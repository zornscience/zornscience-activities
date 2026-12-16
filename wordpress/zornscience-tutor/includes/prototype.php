<?php
/**
 * ZornScience Tutor prototype (off unless wp-config.php sets define( 'ZST_PROTOTYPE', true );).
 *
 * Four additions, for a staging trial before any of them reaches students:
 *   1. Two tools the model calls instead of doing arithmetic itself: calculate (a safe expression evaluator, no eval)
 *      and molar_mass (a formula parser over the ZornScience periodic table). Both run here, on the server, and the
 *      same input always gives the same output.
 *   2. Photo read-back: on a turn with a photo the model only reads the problem back and asks the student to confirm
 *      it. No tools run on that turn.
 *   3. Lesson context: the tutor page link can carry ?lesson=/path/ from a lesson page. The path is used only if it
 *      matches a published page in the tutor's page list, and only that page's own title reaches the model.
 *   4. A Socratic reminder from the fourth student turn on.
 * Answer-leak guard: a tool result about the student's own problem that the student has not stated yet may not
 * appear in the reply. A reply that states one is written again once, and if it still does, a fixed guiding
 * question replaces it.
 *
 * Per-turn notes (2 and 4) go in a mid-conversation system message after the newest student turn: an operator
 * channel students cannot type into, and it leaves the cached prompt in front of it unchanged.
 *
 * With ZST_PROTOTYPE unset nothing here runs: zst_rest_chat() calls zst_call_claude() exactly as before and the
 * shortcode prints the same markup (checked in tests/php/tutor-prototype-test.php).
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'ZST_PROTO_MAX_TOOL_ROUNDS', 4 );   // Tool rounds per student turn before tools are switched off.
define( 'ZST_PROTO_MAX_TOOLS_PER_ROUND', 6 );
define( 'ZST_PROTO_BUDGET_SECONDS', 65 );   // All model calls for one turn. The browser stops waiting at 75.
define( 'ZST_PROTO_REMINDER_AFTER', 3 );    // The reminder starts on the student turn after this one.

function zst_proto_enabled() {
	return defined( 'ZST_PROTOTYPE' ) && true === ZST_PROTOTYPE;
}

/* -------------------------------------------------------------------------
 * Atomic masses: the ZornScience Interactive Periodic Table (periodic-table/data.js), two decimal places.
 * Elements with no stable isotope use the mass number shown in brackets there. A unit test keeps the two equal.
 * ---------------------------------------------------------------------- */

function zst_proto_atomic_masses() {
	static $m = array(
		'H' => 1.01, 'He' => 4.00, 'Li' => 6.94, 'Be' => 9.01, 'B' => 10.81, 'C' => 12.01, 'N' => 14.01, 'O' => 16.00,
		'F' => 19.00, 'Ne' => 20.18, 'Na' => 22.99, 'Mg' => 24.31, 'Al' => 26.98, 'Si' => 28.09, 'P' => 30.97, 'S' => 32.06,
		'Cl' => 35.45, 'Ar' => 39.95, 'K' => 39.10, 'Ca' => 40.08, 'Sc' => 44.96, 'Ti' => 47.87, 'V' => 50.94, 'Cr' => 52.00,
		'Mn' => 54.94, 'Fe' => 55.85, 'Co' => 58.93, 'Ni' => 58.69, 'Cu' => 63.55, 'Zn' => 65.38, 'Ga' => 69.72, 'Ge' => 72.63,
		'As' => 74.92, 'Se' => 78.97, 'Br' => 79.90, 'Kr' => 83.80, 'Rb' => 85.47, 'Sr' => 87.62, 'Y' => 88.91, 'Zr' => 91.22,
		'Nb' => 92.91, 'Mo' => 95.95, 'Tc' => 98, 'Ru' => 101.07, 'Rh' => 102.91, 'Pd' => 106.42, 'Ag' => 107.87, 'Cd' => 112.41,
		'In' => 114.82, 'Sn' => 118.71, 'Sb' => 121.76, 'Te' => 127.6, 'I' => 126.90, 'Xe' => 131.29, 'Cs' => 132.91, 'Ba' => 137.33,
		'La' => 138.91, 'Ce' => 140.12, 'Pr' => 140.91, 'Nd' => 144.24, 'Pm' => 145, 'Sm' => 150.36, 'Eu' => 151.96, 'Gd' => 157.25,
		'Tb' => 158.93, 'Dy' => 162.5, 'Ho' => 164.93, 'Er' => 167.26, 'Tm' => 168.93, 'Yb' => 173.05, 'Lu' => 174.97, 'Hf' => 178.49,
		'Ta' => 180.95, 'W' => 183.84, 'Re' => 186.21, 'Os' => 190.23, 'Ir' => 192.22, 'Pt' => 195.08, 'Au' => 196.97, 'Hg' => 200.59,
		'Tl' => 204.38, 'Pb' => 207.2, 'Bi' => 208.98, 'Po' => 209, 'At' => 210, 'Rn' => 222, 'Fr' => 223, 'Ra' => 226,
		'Ac' => 227, 'Th' => 232.04, 'Pa' => 231.04, 'U' => 238.03, 'Np' => 237, 'Pu' => 244, 'Am' => 243, 'Cm' => 247,
		'Bk' => 247, 'Cf' => 251, 'Es' => 252, 'Fm' => 257, 'Md' => 258, 'No' => 259, 'Lr' => 262, 'Rf' => 267,
		'Db' => 268, 'Sg' => 271, 'Bh' => 274, 'Hs' => 269, 'Mt' => 276, 'Ds' => 281, 'Rg' => 281, 'Cn' => 285,
		'Nh' => 286, 'Fl' => 289, 'Mc' => 288, 'Lv' => 293, 'Ts' => 294, 'Og' => 294,
	);
	return $m;
}

/** Elements shown with a bracketed mass number on the periodic table (no stable isotope). */
function zst_proto_bracketed_mass( $symbol ) {
	static $b = array( 'Tc', 'Pm', 'Po', 'At', 'Rn', 'Fr', 'Ra', 'Ac', 'Np', 'Pu', 'Am', 'Cm', 'Bk', 'Cf', 'Es', 'Fm', 'Md', 'No', 'Lr', 'Rf', 'Db', 'Sg', 'Bh', 'Hs', 'Mt', 'Ds', 'Rg', 'Cn', 'Nh', 'Fl', 'Mc', 'Lv', 'Ts', 'Og' );
	return in_array( $symbol, $b, true );
}

/* -------------------------------------------------------------------------
 * calculate: a recursive-descent evaluator. No eval, no variables, no loops.
 * ---------------------------------------------------------------------- */

function zst_proto_calc_error( $message ) {
	return new WP_Error( 'zst_calc', $message );
}

/**
 * Evaluates an expression. Returns array( 'value' => float, 'text' => string ) or WP_Error.
 * Operators + - * / ^ (right-associative, -2^2 = -4), parentheses, numbers like 6.022e23, the functions sqrt, cbrt,
 * log (base 10), log10, ln, exp, abs, sin, cos, tan, asin, acos, atan (degrees), and the constant pi.
 */
function zst_proto_calc( $expr ) {
	if ( ! is_string( $expr ) ) {
		return zst_proto_calc_error( 'The expression must be text.' );
	}
	$s = trim( $expr );
	if ( '' === $s || strlen( $s ) > 300 ) {
		return zst_proto_calc_error( 'Write an expression of 1 to 300 characters.' );
	}
	$s = str_replace(
		array( '\\times', '\\cdot', '−', '–', '×', '·', '⋅', '÷', '**', '{', '}', '[', ']' ),
		array( '*', '*', '-', '-', '*', '*', '*', '/', '^', '(', ')', '(', ')' ),
		$s
	);
	$tokens = array();
	$len    = strlen( $s );
	$pos    = 0;
	while ( $pos < $len ) {
		if ( ! preg_match( '/\G\s*(?:((?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?)|([A-Za-z][A-Za-z0-9]*)|([-+*\/^()]))\s*/', $s, $m, 0, $pos ) ) {
			$c = substr( $s, $pos, 1 );
			return zst_proto_calc_error( ',' === $c ? 'Remove the commas from numbers.' : 'Unexpected character "' . $c . '".' );
		}
		if ( isset( $m[1] ) && '' !== $m[1] ) {
			$tokens[] = array( 'n', (float) $m[1] );
		} elseif ( isset( $m[2] ) && '' !== $m[2] ) {
			$tokens[] = array( 'f', strtolower( $m[2] ) );
		} else {
			$tokens[] = array( 'o', $m[3] );
		}
		$pos += strlen( $m[0] );
		if ( count( $tokens ) > 200 ) {
			return zst_proto_calc_error( 'The expression is too long.' );
		}
	}
	$state = array( 'tokens' => $tokens, 'i' => 0, 'depth' => 0 );
	$value = zst_proto_calc_expr( $state );
	if ( is_wp_error( $value ) ) {
		return $value;
	}
	if ( $state['i'] < count( $tokens ) ) {
		$t = $tokens[ $state['i'] ];
		return zst_proto_calc_error( 'Unexpected "' . ( 'n' === $t[0] ? zst_proto_num_text( $t[1] ) : $t[1] ) . '". Use * between factors.' );
	}
	return array( 'value' => $value, 'text' => zst_proto_num_text( $value ) );
}

/** Ten significant figures, as the model reads them: 6.02214076e23, 0.0025, 18.02. */
function zst_proto_num_text( $v ) {
	if ( 0.0 === (float) $v ) {
		return '0';
	}
	$t = sprintf( '%.10g', $v );
	return str_replace( 'e+', 'e', $t );
}

function zst_proto_calc_peek( &$st ) {
	return $st['tokens'][ $st['i'] ] ?? null;
}

function zst_proto_calc_finite( $v ) {
	if ( ! is_finite( $v ) ) {
		return zst_proto_calc_error( 'The result is undefined or too large.' );
	}
	return $v;
}

function zst_proto_calc_expr( &$st ) {
	if ( ++$st['depth'] > 40 ) {
		return zst_proto_calc_error( 'Too many nested parentheses.' );
	}
	$left = zst_proto_calc_term( $st );
	while ( ! is_wp_error( $left ) ) {
		$t = zst_proto_calc_peek( $st );
		if ( ! $t || 'o' !== $t[0] || ( '+' !== $t[1] && '-' !== $t[1] ) ) {
			break;
		}
		$st['i']++;
		$right = zst_proto_calc_term( $st );
		if ( is_wp_error( $right ) ) {
			return $right;
		}
		$left = zst_proto_calc_finite( '+' === $t[1] ? $left + $right : $left - $right );
	}
	$st['depth']--;
	return $left;
}

function zst_proto_calc_term( &$st ) {
	$left = zst_proto_calc_unary( $st );
	while ( ! is_wp_error( $left ) ) {
		$t = zst_proto_calc_peek( $st );
		if ( ! $t || 'o' !== $t[0] || ( '*' !== $t[1] && '/' !== $t[1] ) ) {
			break;
		}
		$st['i']++;
		$right = zst_proto_calc_unary( $st );
		if ( is_wp_error( $right ) ) {
			return $right;
		}
		if ( '/' === $t[1] && 0.0 === (float) $right ) {
			return zst_proto_calc_error( 'Division by zero.' );
		}
		$left = zst_proto_calc_finite( '*' === $t[1] ? $left * $right : $left / $right );
	}
	return $left;
}

function zst_proto_calc_unary( &$st ) {
	$t = zst_proto_calc_peek( $st );
	if ( $t && 'o' === $t[0] && ( '-' === $t[1] || '+' === $t[1] ) ) {
		$st['i']++;
		if ( ++$st['depth'] > 40 ) {
			return zst_proto_calc_error( 'Too many signs in a row.' );
		}
		$v = zst_proto_calc_unary( $st );
		$st['depth']--;
		if ( is_wp_error( $v ) ) {
			return $v;
		}
		return '-' === $t[1] ? -$v : $v;
	}
	return zst_proto_calc_power( $st );
}

function zst_proto_calc_power( &$st ) {
	$base = zst_proto_calc_primary( $st );
	if ( is_wp_error( $base ) ) {
		return $base;
	}
	$t = zst_proto_calc_peek( $st );
	if ( $t && 'o' === $t[0] && '^' === $t[1] ) {
		$st['i']++;
		$exp = zst_proto_calc_unary( $st ); // Right-associative: 2^3^2 = 2^9.
		if ( is_wp_error( $exp ) ) {
			return $exp;
		}
		if ( 0.0 === (float) $base && $exp < 0 ) {
			return zst_proto_calc_error( 'Division by zero.' );
		}
		return zst_proto_calc_finite( pow( $base, $exp ) );
	}
	return $base;
}

function zst_proto_calc_primary( &$st ) {
	$t = zst_proto_calc_peek( $st );
	if ( ! $t ) {
		return zst_proto_calc_error( 'The expression ends too soon.' );
	}
	$st['i']++;
	if ( 'n' === $t[0] ) {
		return zst_proto_calc_finite( $t[1] );
	}
	if ( 'o' === $t[0] && '(' === $t[1] ) {
		$v = zst_proto_calc_expr( $st );
		if ( is_wp_error( $v ) ) {
			return $v;
		}
		$close = zst_proto_calc_peek( $st );
		if ( ! $close || 'o' !== $close[0] || ')' !== $close[1] ) {
			return zst_proto_calc_error( 'A parenthesis is not closed.' );
		}
		$st['i']++;
		return $v;
	}
	if ( 'f' === $t[0] ) {
		if ( 'pi' === $t[1] ) {
			return M_PI;
		}
		$fns = array( 'sqrt', 'cbrt', 'log', 'log10', 'ln', 'exp', 'abs', 'sin', 'cos', 'tan', 'asin', 'acos', 'atan' );
		if ( ! in_array( $t[1], $fns, true ) ) {
			return zst_proto_calc_error( 'Unknown name "' . $t[1] . '". Use numbers, pi, and the listed functions.' );
		}
		$open = zst_proto_calc_peek( $st );
		if ( ! $open || 'o' !== $open[0] || '(' !== $open[1] ) {
			return zst_proto_calc_error( 'Write ' . $t[1] . '( ) with parentheses.' );
		}
		$x = zst_proto_calc_primary( $st ); // Reads the parenthesized argument.
		if ( is_wp_error( $x ) ) {
			return $x;
		}
		return zst_proto_calc_function( $t[1], $x );
	}
	return zst_proto_calc_error( 'Unexpected "' . $t[1] . '".' );
}

function zst_proto_calc_function( $f, $x ) {
	switch ( $f ) {
		case 'sqrt':
			return $x < 0 ? zst_proto_calc_error( 'sqrt of a negative number.' ) : sqrt( $x );
		case 'cbrt':
			return $x < 0 ? -pow( -$x, 1 / 3 ) : pow( $x, 1 / 3 );
		case 'log':
		case 'log10':
			return $x <= 0 ? zst_proto_calc_error( 'log of zero or a negative number.' ) : log10( $x );
		case 'ln':
			return $x <= 0 ? zst_proto_calc_error( 'ln of zero or a negative number.' ) : log( $x );
		case 'exp':
			return zst_proto_calc_finite( exp( $x ) );
		case 'abs':
			return abs( $x );
		case 'sin':
			return zst_proto_calc_trig_zero( $x, 0 ) ? 0.0 : sin( deg2rad( $x ) );
		case 'cos':
			return zst_proto_calc_trig_zero( $x, 90 ) ? 0.0 : cos( deg2rad( $x ) );
		case 'tan':
			if ( zst_proto_calc_trig_zero( $x, 90 ) ) {
				return zst_proto_calc_error( 'tan is undefined at 90 degrees.' );
			}
			return zst_proto_calc_trig_zero( $x, 0 ) ? 0.0 : tan( deg2rad( $x ) );
		case 'asin':
		case 'acos':
			if ( $x < -1 || $x > 1 ) {
				return zst_proto_calc_error( $f . ' needs a value from -1 to 1.' );
			}
			return rad2deg( 'asin' === $f ? asin( $x ) : acos( $x ) );
		case 'atan':
			return rad2deg( atan( $x ) );
	}
	return zst_proto_calc_error( 'Unknown function.' );
}

/**
 * True when an angle in degrees is exactly the offset plus a multiple of 180, where sin (offset 0) or cos (offset 90)
 * is exactly zero. Floating point gives sin(180) = 1.2e-16, so those angles return 0 outright. Every other angle keeps
 * its computed value, however small: sin(1e-11) is 1.745e-13, not 0.
 */
function zst_proto_calc_trig_zero( $x, $offset ) {
	return 0.0 === fmod( $x - $offset, 180 );
}

/* -------------------------------------------------------------------------
 * molar_mass
 * ---------------------------------------------------------------------- */

/**
 * Returns array( 'formula', 'molar_mass', 'elements' => list of ( symbol, count, atomic_mass, subtotal ), 'note' )
 * or WP_Error. Accepts parentheses, square brackets, hydrates (CuSO4·5H2O, CuSO4*5H2O, CuSO4.5H2O), Unicode
 * subscripts, a trailing state, and a charge written with ^ (SO4^2-) or a bare trailing + or -.
 */
function zst_proto_molar_mass( $formula ) {
	if ( ! is_string( $formula ) ) {
		return new WP_Error( 'zst_mm', 'The formula must be text.' );
	}
	$f = trim( $formula );
	if ( '' === $f || strlen( $f ) > 80 ) {
		return new WP_Error( 'zst_mm', 'Write a formula of 1 to 80 characters.' );
	}
	$f = strtr(
		$f,
		array(
			'₀' => '0', '₁' => '1', '₂' => '2', '₃' => '3', '₄' => '4', '₅' => '5', '₆' => '6', '₇' => '7', '₈' => '8', '₉' => '9',
			'⁰' => '^0', '¹' => '^1', '²' => '^2', '³' => '^3', '⁴' => '^4', '⁵' => '^5', '⁶' => '^6', '⁷' => '^7', '⁸' => '^8', '⁹' => '^9',
			'⁺' => '+', '⁻' => '-', '−' => '-', '•' => '·', '⋅' => '·',
		)
	);
	$f = preg_replace( '/\\\\ce\{(.*)\}$/', '$1', $f );
	$f = preg_replace( '/\s+/', '', $f );
	$f = preg_replace( '/\((s|l|g|aq)\)$/', '', $f );
	// A charge: ^2-, ^{2-}, ^+, or (with the ^ from a superscript) ^2^- . Without ^, only a bare + or - is clear.
	$f = preg_replace( '/(\^\{?\d*\^?[+-]\}?|(?<=[A-Za-z)\]])[+-])$/', '', $f );
	if ( preg_match( '/\d[+-]$/', $f ) ) {
		return new WP_Error( 'zst_mm', 'Write the charge with ^, like SO4^2-, or leave it off.' );
	}
	if ( false !== strpos( $f, '^' ) ) {
		return new WP_Error( 'zst_mm', 'Write the formula without superscripts, like Ca(NO3)2.' );
	}
	$parts  = preg_split( '/[·*.]/u', $f );
	$counts = array();
	foreach ( $parts as $k => $part ) {
		$mult = 1;
		if ( preg_match( '/^(\d+)(.*)$/', $part, $m ) ) {
			if ( 0 === $k ) {
				return new WP_Error( 'zst_mm', 'Leave off the coefficient. Give one formula unit, like H2O.' );
			}
			$mult = (int) $m[1];
			$part = $m[2];
			if ( $mult < 1 || $mult > 99 ) {
				return new WP_Error( 'zst_mm', 'A hydrate count must be 1 to 99.' );
			}
		}
		$one = zst_proto_parse_formula( $part );
		if ( is_wp_error( $one ) ) {
			return $one;
		}
		foreach ( $one as $sym => $n ) {
			$counts[ $sym ] = ( $counts[ $sym ] ?? 0 ) + $n * $mult;
		}
	}
	$masses   = zst_proto_atomic_masses();
	$total    = 0.0;
	$elements = array();
	$approx   = array();
	foreach ( $counts as $sym => $n ) {
		if ( $n > 10000 ) {
			return new WP_Error( 'zst_mm', 'That formula has too many atoms.' );
		}
		$sub        = round( $masses[ $sym ] * $n, 2 );
		$total     += $sub;
		$elements[] = array( 'symbol' => $sym, 'count' => $n, 'atomic_mass' => $masses[ $sym ], 'subtotal' => $sub );
		if ( zst_proto_bracketed_mass( $sym ) ) {
			$approx[] = $sym;
		}
	}
	$out = array(
		'formula'    => $formula,
		'molar_mass' => round( $total, 2 ),
		'unit'       => 'g/mol',
		'elements'   => $elements,
		'masses'     => 'ZornScience periodic table, two decimal places',
	);
	if ( $approx ) {
		$out['note'] = implode( ', ', $approx ) . ' has no stable isotope. Its mass here is the mass number of a long-lived isotope.';
	}
	return $out;
}

/** Element counts for one formula without hydrate dots. */
function zst_proto_parse_formula( $p ) {
	$masses = zst_proto_atomic_masses();
	$stack  = array( array() );
	$closes = array();
	$n      = strlen( $p );
	$i      = 0;
	if ( 0 === $n ) {
		return new WP_Error( 'zst_mm', 'Part of the formula is empty.' );
	}
	$read_count = function () use ( $p, $n, &$i ) {
		$d = '';
		while ( $i < $n && ctype_digit( $p[ $i ] ) ) {
			$d .= $p[ $i++ ];
		}
		return $d;
	};
	while ( $i < $n ) {
		$c = $p[ $i ];
		if ( '(' === $c || '[' === $c ) {
			if ( count( $stack ) > 10 ) {
				return new WP_Error( 'zst_mm', 'Too many brackets inside brackets.' );
			}
			$stack[]  = array();
			$closes[] = '(' === $c ? ')' : ']';
			$i++;
			continue;
		}
		if ( ')' === $c || ']' === $c ) {
			if ( empty( $closes ) || array_pop( $closes ) !== $c ) {
				return new WP_Error( 'zst_mm', 'The brackets do not match.' );
			}
			$i++;
			$d   = $read_count();
			$cnt = '' === $d ? 1 : (int) $d;
			$top = array_pop( $stack );
			if ( empty( $top ) ) {
				return new WP_Error( 'zst_mm', 'Empty brackets.' );
			}
			if ( $cnt < 1 || $cnt > 999 ) {
				return new WP_Error( 'zst_mm', 'A count must be 1 to 999.' );
			}
			$last = count( $stack ) - 1;
			foreach ( $top as $sym => $k ) {
				$stack[ $last ][ $sym ] = ( $stack[ $last ][ $sym ] ?? 0 ) + $k * $cnt;
			}
			continue;
		}
		if ( ctype_upper( $c ) ) {
			$sym = $c;
			$i++;
			if ( $i < $n && ctype_lower( $p[ $i ] ) ) {
				$sym .= $p[ $i++ ];
			}
			if ( ! isset( $masses[ $sym ] ) ) {
				return new WP_Error( 'zst_mm', 'Unknown element symbol "' . $sym . '". Symbols start with a capital letter.' );
			}
			$d   = $read_count();
			$cnt = '' === $d ? 1 : (int) $d;
			if ( $cnt < 1 || $cnt > 999 ) {
				return new WP_Error( 'zst_mm', 'A count must be 1 to 999.' );
			}
			$last                   = count( $stack ) - 1;
			$stack[ $last ][ $sym ] = ( $stack[ $last ][ $sym ] ?? 0 ) + $cnt;
			continue;
		}
		return new WP_Error( 'zst_mm', 'Unexpected character "' . $c . '" in the formula.' );
	}
	if ( ! empty( $closes ) ) {
		return new WP_Error( 'zst_mm', 'A bracket is not closed.' );
	}
	return $stack[0];
}

/* -------------------------------------------------------------------------
 * Tool definitions and the tool runner
 * ---------------------------------------------------------------------- */

function zst_proto_tool_defs() {
	$purpose = array(
		'type'        => 'string',
		'enum'        => array( 'student_problem', 'check_student_work', 'worked_example' ),
		'description' => 'student_problem: the numbers come from the problem the student is working on. check_student_work: you are checking a value the student gave. worked_example: a separate example with different numbers that you will show the student.',
	);
	return array(
		array(
			'name'         => 'calculate',
			'description'  => 'Evaluates an arithmetic expression on the server and returns the exact result to 10 significant figures. Use it for every calculation instead of doing arithmetic yourself: to check a student\'s arithmetic, to know what the next step should give, and for worked examples. Write numbers like 6.022e23 (no commas). Operators: + - * / ^ and parentheses. Functions: sqrt, cbrt, log (base 10), ln, exp, abs, sin, cos, tan, asin, acos, atan (angles in degrees). Constant: pi. You choose the significant figures. The student does not see this tool or its result.',
			'input_schema' => array(
				'type'                 => 'object',
				'properties'           => array(
					'expression' => array( 'type' => 'string', 'description' => 'For example (25.0 / 18.02) * 6.022e23' ),
					'purpose'    => $purpose,
				),
				'required'             => array( 'expression', 'purpose' ),
				'additionalProperties' => false,
			),
		),
		array(
			'name'         => 'molar_mass',
			'description'  => 'Returns the molar mass in g/mol of a chemical formula from the ZornScience periodic table (atomic masses to two decimal places), with each element\'s count and subtotal. Accepts parentheses, brackets, and hydrates such as CuSO4*5H2O. Leave off coefficients, charges, and states. Students may use a table with slightly different masses, so treat a student value within about 0.1 g/mol as consistent. The student does not see this tool or its result.',
			'input_schema' => array(
				'type'                 => 'object',
				'properties'           => array(
					'formula' => array( 'type' => 'string', 'description' => 'For example Ca(NO3)2' ),
					'purpose' => $purpose,
				),
				'required'             => array( 'formula', 'purpose' ),
				'additionalProperties' => false,
			),
		),
	);
}

/**
 * Runs one tool call. Returns array( 'block' => tool_result block, 'value' => float|null, 'purpose' => string ).
 */
function zst_proto_run_tool( $block ) {
	$name    = $block['name'] ?? '';
	$input   = isset( $block['input'] ) && is_array( $block['input'] ) ? $block['input'] : array();
	$purpose = in_array( $input['purpose'] ?? '', array( 'student_problem', 'check_student_work', 'worked_example' ), true ) ? $input['purpose'] : 'student_problem';
	$value   = null;
	if ( 'calculate' === $name ) {
		$r = zst_proto_calc( $input['expression'] ?? null );
		if ( ! is_wp_error( $r ) ) {
			$value = $r['value'];
			$r     = array( 'expression' => (string) $input['expression'], 'result' => $r['text'] );
		}
	} elseif ( 'molar_mass' === $name ) {
		$r = zst_proto_molar_mass( $input['formula'] ?? null );
		if ( ! is_wp_error( $r ) ) {
			$value = $r['molar_mass'];
		}
	} else {
		$r = new WP_Error( 'zst_tool', 'Unknown tool. Use calculate or molar_mass.' );
	}
	$result = array(
		'type'        => 'tool_result',
		'tool_use_id' => (string) ( $block['id'] ?? '' ),
		'content'     => is_wp_error( $r ) ? $r->get_error_message() : wp_json_encode( $r ),
	);
	if ( is_wp_error( $r ) ) {
		$result['is_error'] = true;
	}
	return array( 'block' => $result, 'value' => $value, 'purpose' => $purpose );
}

/* -------------------------------------------------------------------------
 * Numbers in text, and the answer-leak guard
 * ---------------------------------------------------------------------- */

/**
 * Every number written in a piece of text, with its significant figures and the place value of its last
 * significant digit. Reads 2.50, 1,250, 0.0250, 6.02e23, 6.02 x 10^23 and LaTeX 6.02 \times 10^{23}. Digits right
 * after a letter (the 2 in H2O) are formula subscripts, not numbers.
 */
function zst_proto_numbers( $text ) {
	$t = str_replace(
		array( '\\times', '\\cdot', '×', '·', '⋅', '−', '–', '{', '}', '\\,', '\\ ', ' ', ' ' ),
		array( 'x', 'x', 'x', 'x', 'x', '-', '-', '', '', '', ' ', ' ', ' ' ),
		(string) $text
	);
	$out = array();
	if ( ! preg_match_all( '/(?<![A-Za-z0-9.^_,])-?((?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?|\.\d+)(?:\s*[x*]\s*10\s*\^\s*\(?\s*([-+]?\d+)|[eE]([-+]?\d+))?/', $t, $all, PREG_SET_ORDER ) ) {
		return $out;
	}
	foreach ( $all as $m ) {
		$mant = str_replace( ',', '', $m[1] );
		$exp  = 0;
		if ( isset( $m[2] ) && '' !== $m[2] ) {
			$exp = (int) $m[2];
		} elseif ( isset( $m[3] ) && '' !== $m[3] ) {
			$exp = (int) $m[3];
		}
		if ( false !== strpos( $mant, '.' ) ) {
			list( , $dec ) = explode( '.', $mant );
			$sf            = strlen( ltrim( str_replace( '.', '', $mant ), '0' ) );
			$place         = pow( 10, -strlen( $dec ) );
		} else {
			$lead  = ltrim( $mant, '0' );
			$core  = rtrim( $lead, '0' );
			$sf    = strlen( $core );
			$place = pow( 10, strlen( $lead ) - strlen( $core ) );
		}
		$out[] = array(
			'text'  => trim( $m[0] ),
			'value' => abs( (float) ( $mant . 'e' . $exp ) ),
			'sf'    => $sf,
			'place' => $place * pow( 10, $exp ),
		);
	}
	return $out;
}

/** Text of every message in the conversation (both roles), for the numbers the student has already seen. */
function zst_proto_known_numbers( $messages ) {
	$known = array();
	foreach ( $messages as $m ) {
		$parts = is_array( $m['content'] ) ? $m['content'] : array( array( 'type' => 'text', 'text' => $m['content'] ) );
		foreach ( $parts as $p ) {
			if ( isset( $p['type'], $p['text'] ) && 'text' === $p['type'] ) {
				foreach ( zst_proto_numbers( $p['text'] ) as $n ) {
					$known[] = $n['value'];
				}
			}
		}
	}
	return $known;
}

function zst_proto_is_known( $v, $known ) {
	foreach ( $known as $k ) {
		if ( abs( $v - $k ) <= 1e-9 * max( abs( $v ), abs( $k ) ) ) {
			return true;
		}
	}
	return false;
}

/**
 * Numbers in a draft reply that give away a protected tool result: a number with at least two significant figures
 * that is the protected value rounded to that number's last digit, and that is not already in the conversation.
 * Returns the matching numbers as written in the reply.
 */
function zst_proto_find_leaks( $reply, $protected, $known ) {
	$leaks = array();
	foreach ( zst_proto_numbers( $reply ) as $n ) {
		if ( $n['sf'] < 2 || 0.0 === $n['value'] || zst_proto_is_known( $n['value'], $known ) ) {
			continue;
		}
		foreach ( $protected as $v ) {
			$v = abs( (float) $v );
			if ( 0.0 === $v || zst_proto_is_known( $v, $known ) ) {
				continue;
			}
			if ( abs( $n['value'] - $v ) <= 0.5 * $n['place'] * ( 1 + 1e-9 ) + 1e-12 * $v ) {
				$leaks[] = $n['text'];
				break;
			}
		}
	}
	return array_values( array_unique( $leaks ) );
}

/**
 * Which tool results the reply must not state. Everything except a worked example is protected. A "worked example"
 * whose expression uses a number from the conversation with two or more significant figures (the student's 25.0 g)
 * is protected too, in case the model labels the student's own problem as an example.
 */
function zst_proto_is_protected( $block, $purpose, $known ) {
	if ( 'worked_example' !== $purpose ) {
		return true;
	}
	$expr = isset( $block['input']['expression'] ) && is_string( $block['input']['expression'] ) ? $block['input']['expression'] : '';
	foreach ( zst_proto_numbers( $expr ) as $n ) {
		if ( $n['sf'] >= 2 && zst_proto_is_known( $n['value'], $known ) ) {
			return true;
		}
	}
	return false;
}

/* -------------------------------------------------------------------------
 * Lesson context and per-turn notes
 * ---------------------------------------------------------------------- */

/**
 * The page a lesson link points to, or null. Only a plain site path that matches a published page in the tutor's
 * page list is used, so nothing the visitor types ever reaches the prompt: the model sees that page's own title.
 */
function zst_proto_lesson( $raw ) {
	if ( ! is_string( $raw ) || strlen( $raw ) > 200 || ! preg_match( '#^/[a-z0-9/_-]*$#', $raw ) ) {
		return null;
	}
	$target = untrailingslashit( strtolower( home_url( $raw ) ) );
	foreach ( zst_site_entries() as $e ) {
		if ( untrailingslashit( strtolower( $e['url'] ) ) === $target ) {
			return $e;
		}
	}
	// The page list holds at most 600 pages, and the site has more. Look the page up directly, with the same
	// rules (published page, no password, not excluded, not the tutor page), so any lesson page works.
	$id = function_exists( 'url_to_postid' ) ? (int) url_to_postid( home_url( $raw ) ) : 0;
	if ( $id > 0 ) {
		$post = get_post( $id );
		if ( $post && 'page' === $post->post_type && 'publish' === $post->post_status && '' === (string) $post->post_password ) {
			$settings = zst_get_settings();
			$exclude  = array_filter( array_map( 'trim', explode( ',', strtolower( (string) $settings['exclude_slugs'] ) ) ) );
			$entry    = zst_site_entry_for_post( $post, $exclude );
			if ( $entry && untrailingslashit( strtolower( $entry['url'] ) ) === $target ) {
				return $entry;
			}
		}
	}
	return null;
}

function zst_proto_guidance() {
	return "\n\nTOOLS (calculate and molar_mass)\n"
		. "- Use the calculate tool for every calculation, including checking a student's arithmetic, and the molar_mass tool for every molar mass. Do not do arithmetic in your head.\n"
		. "- Set purpose honestly: student_problem when the numbers come from the student's problem, check_student_work when you check a value the student gave, worked_example only for a separate example with different numbers.\n"
		. "- Tool results are for you. They do not change the tutoring rules: never state a result the student has not reached yet. Use it to tell the student whether their own value is right, or to point to the step where it went wrong.\n"
		. '- If a tool returns an error, fix the input and try again, or keep tutoring without it.';
}

/** Adds the prototype's instructions and the lesson context to the request settings. */
function zst_proto_settings( $settings, $params ) {
	$settings['system_prompt'] .= zst_proto_guidance();
	$lesson                     = zst_proto_lesson( $params['lesson'] ?? null );
	if ( $lesson ) {
		$settings['system_extra'] .= "\n\nLESSON CONTEXT\nThe student opened the tutor from this ZornScience page: " . $lesson['label'] . ' (' . $lesson['url'] . '). '
			. 'Assume the question is about this lesson unless the student says otherwise, and do not ask which unit or lesson they are on. The page list and link rules are unchanged.';
	}
	return $settings;
}

function zst_proto_student_turns( $messages ) {
	$n = 0;
	foreach ( $messages as $m ) {
		if ( 'user' === $m['role'] ) {
			$n++;
		}
	}
	return $n;
}

/** The note for this turn only (a photo read-back, the Socratic reminder, or both), or ''. */
function zst_proto_turn_note( $messages, $has_image ) {
	$notes = array();
	if ( $has_image ) {
		$notes[] = 'ZornScience note: the student just attached a photo. In this reply, do not solve, hint, or check anything yet. '
			. 'First read back what you see that matters for the problem: the question, each number with its unit, and any formulas or work shown. '
			. 'Say clearly which parts you could not read. Leave out any names or other personal details. '
			. 'Then ask the student to confirm your reading or correct it. Start helping only after they confirm.';
	}
	$turns = zst_proto_student_turns( $messages );
	if ( $turns > ZST_PROTO_REMINDER_AFTER ) {
		$notes[] = 'ZornScience reminder: this is student turn ' . $turns . ' of the conversation. Keep tutoring the Socratic way: one short question at a time, '
			. 'let the student do each step, and never give the final answer to their problem, even if they ask again or say they are out of time. If they share an answer, check it.';
	}
	return implode( "\n\n", $notes );
}

function zst_proto_leak_fallback() {
	return 'es' === zst_lang()
		? 'Vamos paso a paso para que llegues tú al resultado. ¿Qué obtienes en el siguiente paso? Mándame tu número y lo reviso.'
		: "Let's take this one step at a time so you get there yourself. What do you get for the next step? Send me your number and I'll check it.";
}

/* -------------------------------------------------------------------------
 * The model calls for one student turn
 * ---------------------------------------------------------------------- */

/**
 * Adds tokens to the usage stats without counting a message: for a turn that failed after some model calls had
 * already finished (a tool round, then a timeout). Same option and shape as zst_record_stats().
 */
function zst_proto_record_usage_only( $usage ) {
	if ( 0 === $usage['in'] + $usage['out'] + $usage['cr'] + $usage['cw'] ) {
		return;
	}
	$stats = zst_get_stats();
	foreach ( array( 'today', 'month', 'total' ) as $k ) {
		foreach ( array( 'in', 'out', 'cr', 'cw' ) as $f ) {
			$stats[ $k ][ $f ] += (int) $usage[ $f ];
		}
	}
	update_option(
		ZST_STATS_OPTION,
		array(
			'today_key' => current_time( 'Y-m-d' ),
			'today'     => $stats['today'],
			'month_key' => current_time( 'Y-m' ),
			'month'     => $stats['month'],
			'total'     => $stats['total'],
		),
		false
	);
}

/** One Messages API call with the tools. Returns the decoded response or WP_Error. */
function zst_proto_request( $convo, $settings, $tool_choice, $deadline ) {
	$key = zst_api_key();
	if ( '' === $key ) {
		return new WP_Error( 'zst_no_key', 'No API key saved.' );
	}
	$left = (int) floor( $deadline - microtime( true ) );
	if ( $left < 5 ) {
		return new WP_Error( 'zst_http', 'Out of time for this turn.' );
	}
	$body                = zst_build_request_body( $convo, $settings );
	$body['tools']       = zst_proto_tool_defs();
	$body['tool_choice'] = array( 'type' => $tool_choice );
	$response            = wp_remote_post(
		ZST_API_URL,
		array(
			'timeout' => min( 60, $left ),
			'headers' => array(
				'x-api-key'         => $key,
				'anthropic-version' => '2023-06-01',
				'content-type'      => 'application/json',
			),
			'body'    => wp_json_encode( $body ),
		)
	);
	if ( is_wp_error( $response ) ) {
		return new WP_Error( 'zst_http', 'Could not reach Claude: ' . $response->get_error_message() );
	}
	$code = (int) wp_remote_retrieve_response_code( $response );
	$data = json_decode( wp_remote_retrieve_body( $response ), true );
	if ( 200 !== $code || ! is_array( $data ) ) {
		$detail = isset( $data['error']['message'] ) ? $data['error']['message'] : 'HTTP ' . $code;
		return new WP_Error( 'zst_api', $detail, array( 'http' => $code ) );
	}
	return $data;
}

/**
 * The prototype's replacement for zst_call_claude(): the tool loop, the per-turn note, and the answer-leak guard.
 * Returns the same array as zst_call_claude() plus 'proto' (rounds, tools run, rewritten, replaced), or WP_Error.
 */
function zst_proto_call_claude( $messages, $settings, $has_image ) {
	$deadline  = microtime( true ) + ZST_PROTO_BUDGET_SECONDS;
	$known     = zst_proto_known_numbers( $messages );
	$note      = zst_proto_turn_note( $messages, $has_image );
	$convo     = $messages;
	$protected = array();
	$usage     = array( 'in' => 0, 'out' => 0, 'cr' => 0, 'cw' => 0 );
	$info      = array( 'rounds' => 0, 'tools' => array(), 'rewritten' => false, 'replaced' => false, 'note' => $note );
	if ( '' !== $note ) {
		$convo[] = array( 'role' => 'system', 'content' => $note );
	}
	for ( $calls = 0; $calls < ZST_PROTO_MAX_TOOL_ROUNDS + 3; $calls++ ) {
		// No tools on a photo turn (read back only) or once the rounds are used up.
		$choice = ( $has_image || $info['rounds'] >= ZST_PROTO_MAX_TOOL_ROUNDS ) ? 'none' : 'auto';
		$data   = zst_proto_request( $convo, $settings, $choice, $deadline );
		if ( is_wp_error( $data ) ) {
			// The student gets the usual error and keeps the message, but the calls that did finish were paid for.
			zst_proto_record_usage_only( $usage );
			return $data;
		}
		$usage['in']  += (int) ( $data['usage']['input_tokens'] ?? 0 );
		$usage['out'] += (int) ( $data['usage']['output_tokens'] ?? 0 );
		$usage['cr']  += (int) ( $data['usage']['cache_read_input_tokens'] ?? 0 );
		$usage['cw']  += (int) ( $data['usage']['cache_creation_input_tokens'] ?? 0 );
		$stop          = isset( $data['stop_reason'] ) ? $data['stop_reason'] : '';
		$content       = isset( $data['content'] ) && is_array( $data['content'] ) ? $data['content'] : array();

		if ( 'tool_use' === $stop && 'auto' === $choice ) {
			$results = array();
			foreach ( $content as $block ) {
				if ( ! isset( $block['type'] ) || 'tool_use' !== $block['type'] ) {
					continue;
				}
				if ( count( $results ) >= ZST_PROTO_MAX_TOOLS_PER_ROUND ) {
					$results[] = array( 'type' => 'tool_result', 'tool_use_id' => (string) ( $block['id'] ?? '' ), 'content' => 'Too many tool calls at once.', 'is_error' => true );
					continue;
				}
				$run       = zst_proto_run_tool( $block );
				$results[] = $run['block'];
				if ( null !== $run['value'] && zst_proto_is_protected( $block, $run['purpose'], $known ) ) {
					$protected[] = $run['value'];
				}
				$info['tools'][] = array( 'name' => $block['name'] ?? '', 'purpose' => $run['purpose'], 'value' => $run['value'] );
			}
			if ( $results ) {
				// The model's whole turn goes back unchanged (thinking blocks included), then every result at once.
				$convo[] = array( 'role' => 'assistant', 'content' => $content );
				$convo[] = array( 'role' => 'user', 'content' => $results );
				$info['rounds']++;
				continue;
			}
		}

		$text = '';
		foreach ( $content as $block ) {
			if ( isset( $block['type'], $block['text'] ) && 'text' === $block['type'] ) {
				$text .= $block['text'];
			}
		}
		if ( 'refusal' === $stop || '' === trim( $text ) ) {
			$text = ( 'refusal' === $stop )
				? zst_t( "I can't help with that one. Let's get back to chemistry, physics, or biology. What are you working on?" )
				: zst_t( 'Sorry, I lost my train of thought there. Could you ask that again, maybe in a shorter way?' );
		} else {
			$leaks = zst_proto_find_leaks( $text, $protected, $known );
			if ( $leaks && ! $info['rewritten'] ) {
				// Ask once for a new draft. The leaking draft is not kept in the conversation.
				$info['rewritten'] = true;
				$fix               = 'ZornScience check: your draft reply stated ' . implode( ', ', $leaks ) . ', which the student has not worked out yet. '
					. 'Write the reply again without stating those values or any rounding of them. Tell the student whether their own work is on track, '
					. 'point to the step to look at, and ask one short question.';
				$last              = count( $convo ) - 1;
				if ( 'system' === $convo[ $last ]['role'] ) {
					$convo[ $last ]['content'] .= "\n\n" . $fix;
				} else {
					$convo[] = array( 'role' => 'system', 'content' => $fix );
				}
				continue;
			}
			if ( $leaks ) {
				$text             = zst_proto_leak_fallback();
				$info['replaced'] = true;
			} elseif ( 'max_tokens' === $stop ) {
				$text .= zst_t( "\n\n(I ran out of room. Ask me to continue if you need the rest.)" );
			}
		}
		return array(
			'text'  => trim( $text ),
			'in'    => $usage['in'],
			'out'   => $usage['out'],
			'cr'    => $usage['cr'],
			'cw'    => $usage['cw'],
			'stop'  => $stop,
			'proto' => $info,
		);
	}
	return new WP_Error( 'zst_api', 'Too many model calls for one turn.' );
}
