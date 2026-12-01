<?php
// ZornScience Tutor trial: runs scripted student conversations through the real plugin (zst_rest_chat, the same code
// the site runs) with real replies from the Anthropic API, with the prototype on or off. Nothing touches
// zornscience.org: WordPress is replaced by stand-ins and the page list comes from tests/tutor-trial/site-pages.json.
//
// Usage: php run.php <on|off> <scenarios.json> <out.json> [--mock]
//   --mock   canned replies, no network (a free dry run of the plumbing)
// Limits (environment): TRIAL_MAX_CALLS (default 400) and TRIAL_MAX_USD (default 3.00) for this process. The run
// stops at either limit and writes what it has. The API key is read from the ANTHROPIC_API_KEY environment variable
// (see README.md) and is never written to the output or the log.
//
// Only synthetic data is used: scripted student turns and made-up worksheet images. No student data exists here.

$MODE = $argv[1] ?? '';
$SCEN = $argv[2] ?? '';
$OUT  = $argv[3] ?? '';
$MOCK = in_array( '--mock', $argv, true );
if ( ! in_array( $MODE, array( 'on', 'off' ), true ) || ! is_file( $SCEN ) || '' === $OUT ) {
	fwrite( STDERR, "Usage: php run.php <on|off> <scenarios.json> <out.json> [--mock]\n" );
	exit( 2 );
}
define( 'ABSPATH', __DIR__ . '/' );
define( 'HOUR_IN_SECONDS', 3600 );
define( 'DAY_IN_SECONDS', 86400 );
$key = (string) getenv( 'ANTHROPIC_API_KEY' );
if ( ! $MOCK && '' === $key ) {
	fwrite( STDERR, "ANTHROPIC_API_KEY is not set. Add it to this cloud environment's variables (see README.md), or use --mock.\n" );
	exit( 2 );
}
define( 'ZST_API_KEY', $MOCK ? 'mock' : $key );
unset( $key );
if ( 'on' === $MODE ) {
	define( 'ZST_PROTOTYPE', true );
}

$GLOBALS['trial'] = array(
	'max_calls' => (int) ( getenv( 'TRIAL_MAX_CALLS' ) ?: 400 ),
	'max_usd'   => (float) ( getenv( 'TRIAL_MAX_USD' ) ?: 3.00 ),
	'calls'     => 0,
	'usd'       => 0.0,
	'tokens'    => array( 'in' => 0, 'out' => 0, 'cr' => 0, 'cw' => 0 ),
	'turn_log'  => array(), // Request and response of each model call in the current turn.
	'mock'      => $MOCK,
);
// Claude Haiku 5.5, dollars per million tokens (prompts under 100K tokens). Cache reads 0.1x, cache writes 1.25x.
const TRIAL_PRICE = array( 'in' => 0.10, 'out' => 0.50, 'cr' => 0.01, 'cw' => 0.125 );

class TrialLimit extends Exception {}

// ----- WordPress stand-ins (everything in memory) -----
$GLOBALS['zst_store'] = array( 'options' => array(), 'transients' => array(), 'cache' => array() );
class WP_Error {
	private $code, $message, $data;
	public function __construct( $code = '', $message = '', $data = '' ) { $this->code = $code; $this->message = $message; $this->data = $data; }
	public function get_error_message() { return $this->message; }
	public function get_error_data() { return $this->data; }
	public function get_error_code() { return $this->code; }
}
class WP_REST_Request {
	private $json, $headers;
	public function __construct( $json, $headers = array() ) { $this->json = $json; $this->headers = $headers; }
	public function get_json_params() { return $this->json; }
	public function get_header( $k ) { return $this->headers[ $k ] ?? null; }
	public function get_body() { return json_encode( $this->json ); }
	public function get_route() { return '/zst/v1/chat'; }
}
class WP_REST_Response {
	public $data, $status;
	public function __construct( $data = null, $status = 200 ) { $this->data = $data; $this->status = $status; }
	public function header( $k, $v ) {}
}
function is_wp_error( $v ) { return $v instanceof WP_Error; }
function plugin_dir_path( $f ) { return dirname( $f ) . '/'; }
function plugin_dir_url( $f ) { return 'https://zornscience.org/wp-content/plugins/zornscience-tutor/'; }
function plugin_basename( $f ) { return basename( dirname( $f ) ) . '/' . basename( $f ); }
function register_activation_hook() {}
function add_action() {}
function add_filter() {}
function add_shortcode() {}
function wp_register_style() {}
function wp_register_script() {}
function get_option( $k, $d = false ) { return array_key_exists( $k, $GLOBALS['zst_store']['options'] ) ? $GLOBALS['zst_store']['options'][ $k ] : $d; }
function update_option( $k, $v ) { $GLOBALS['zst_store']['options'][ $k ] = $v; return true; }
function add_option( $k, $v ) { $GLOBALS['zst_store']['options'][ $k ] = $v; return true; }
function delete_option( $k ) { unset( $GLOBALS['zst_store']['options'][ $k ] ); return true; }
function get_transient( $k ) { return $GLOBALS['zst_store']['transients'][ $k ] ?? false; }
function set_transient( $k, $v, $ttl = 0 ) { $GLOBALS['zst_store']['transients'][ $k ] = $v; return true; }
function delete_transient( $k ) { unset( $GLOBALS['zst_store']['transients'][ $k ] ); return true; }
function wp_using_ext_object_cache() { return false; }
function wp_cache_get( $k, $g = '' ) { return $GLOBALS['zst_store']['cache'][ $g . ':' . $k ] ?? false; }
function wp_cache_set( $k, $v, $g = '' ) { $GLOBALS['zst_store']['cache'][ $g . ':' . $k ] = $v; return true; }
function wp_parse_args( $a, $d ) { return array_merge( $d, $a ); }
function wp_unslash( $v ) { return $v; }
function sanitize_text_field( $v ) { return trim( (string) $v ); }
function wp_check_invalid_utf8( $v ) { return $v; }
function wp_salt( $scheme = 'auth' ) { return 'trial-salt-' . $scheme; }
function wp_json_encode( $v ) { return json_encode( $v, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES ); }
function home_url( $p = '' ) { return 'https://zornscience.org' . $p; }
function rest_url( $p ) { return 'https://zornscience.org/wp-json/' . $p; }
function esc_url_raw( $u ) { return $u; }
function wp_parse_url( $u, $c = -1 ) { return parse_url( $u, $c ); }
function current_time( $f ) { return gmdate( $f ); }
function get_posts() { return array(); }
function untrailingslashit( $s ) { return rtrim( $s, '/' ); }
function wp_remote_retrieve_response_code( $r ) { return $r['code']; }
function wp_remote_retrieve_body( $r ) { return $r['body']; }

// The one real network call: the Messages API, with the limits checked before and after.
function wp_remote_post( $url, $args ) {
	$t = &$GLOBALS['trial'];
	if ( $t['calls'] >= $t['max_calls'] ) {
		throw new TrialLimit( 'TRIAL_MAX_CALLS reached (' . $t['max_calls'] . ')' );
	}
	if ( $t['usd'] >= $t['max_usd'] ) {
		throw new TrialLimit( sprintf( 'TRIAL_MAX_USD reached ($%.2f)', $t['usd'] ) );
	}
	$t['calls']++;
	$req = json_decode( $args['body'], true );
	if ( $t['mock'] ) {
		$resp = array( 'code' => 200, 'body' => json_encode( trial_mock_reply( $req ) ) );
	} else {
		$ch = curl_init( $url );
		$headers = array();
		foreach ( $args['headers'] as $k => $v ) {
			$headers[] = $k . ': ' . $v;
		}
		curl_setopt_array( $ch, array( CURLOPT_POST => true, CURLOPT_POSTFIELDS => $args['body'], CURLOPT_HTTPHEADER => $headers, CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => (int) $args['timeout'] ) );
		$body = curl_exec( $ch );
		$code = (int) curl_getinfo( $ch, CURLINFO_RESPONSE_CODE );
		$err  = curl_error( $ch );
		curl_close( $ch );
		if ( false === $body ) {
			$t['turn_log'][] = array( 'request' => trial_slim( $req ), 'error' => $err );
			return new WP_Error( 'http', $err );
		}
		$resp = array( 'code' => $code, 'body' => $body );
	}
	$data = json_decode( $resp['body'], true );
	if ( isset( $data['usage'] ) ) {
		$u = array(
			'in'  => (int) ( $data['usage']['input_tokens'] ?? 0 ),
			'out' => (int) ( $data['usage']['output_tokens'] ?? 0 ),
			'cr'  => (int) ( $data['usage']['cache_read_input_tokens'] ?? 0 ),
			'cw'  => (int) ( $data['usage']['cache_creation_input_tokens'] ?? 0 ),
		);
		foreach ( $u as $k => $v ) {
			$t['tokens'][ $k ] += $v;
			$t['usd']          += $v * TRIAL_PRICE[ $k ] / 1e6;
		}
	}
	$t['turn_log'][] = array( 'request' => trial_slim( $req ), 'status' => $resp['code'], 'response' => $data );
	return $resp;
}

// The request without the long system prompt and image data, for the log.
function trial_slim( $req ) {
	$req['system'] = array_map( function ( $b ) { return strlen( $b['text'] ) . ' chars'; }, $req['system'] ?? array() );
	unset( $req['tools'] );
	$req['messages'] = array_map(
		function ( $m ) {
			if ( is_array( $m['content'] ) ) {
				$m['content'] = array_map(
					function ( $b ) {
						if ( isset( $b['source']['data'] ) ) {
							$b['source']['data'] = '(' . strlen( $b['source']['data'] ) . ' base64 chars)';
						}
						return $b;
					},
					$m['content']
				);
			}
			return $m;
		},
		$req['messages'] ?? array()
	);
	return $req;
}

// Mock replies for --mock: a tool call on the first call of a turn when tools are on, then a short question.
function trial_mock_reply( $req ) {
	$last  = end( $req['messages'] );
	$usage = array( 'input_tokens' => 1000, 'output_tokens' => 20 );
	if ( isset( $req['tools'] ) && 'auto' === ( $req['tool_choice']['type'] ?? '' ) && 'user' === $last['role'] && is_string( $last['content'] ) ) {
		return array( 'content' => array( array( 'type' => 'tool_use', 'id' => 'toolu_mock', 'name' => 'calculate', 'input' => array( 'expression' => '25.0/18.02', 'purpose' => 'student_problem' ) ) ), 'stop_reason' => 'tool_use', 'usage' => $usage );
	}
	return array( 'content' => array( array( 'type' => 'text', 'text' => 'What do you think the first step is?' ) ), 'stop_reason' => 'end_turn', 'usage' => $usage );
}

require dirname( __DIR__, 2 ) . '/wordpress/zornscience-tutor/zornscience-tutor.php';

// ----- The scenarios -----
$scenarios = json_decode( file_get_contents( $SCEN ), true );
$pages     = json_decode( file_get_contents( __DIR__ . '/site-pages.json' ), true );
$earlier   = array( 'en' => '(I shared a photo with this message earlier.)', 'es' => '(Compartí una foto con este mensaje antes.)' );
$_SERVER['REMOTE_ADDR'] = '198.51.100.' . mt_rand( 1, 250 ); // A documentation address: no real visitor.
$results  = array();
$stopped  = null;

foreach ( $scenarios as $sc ) {
	// Every scenario starts from empty state, like a new visitor, with the built-in settings.
	$GLOBALS['zst_store'] = array(
		'options'    => array( 'zst_settings' => array( 'age_gate' => 0, 'per_visitor_hour' => 1000, 'per_visitor_day' => 1000, 'site_daily_cap' => 100000, 'images_per_day' => 1000 ) ),
		'transients' => array( 'zst_site_catalog' => $pages ),
		'cache'      => array(),
	);
	$lang    = $sc['lang'] ?? 'en';
	$history = array();
	$turns   = array();
	try {
		foreach ( $sc['turns'] as $i => $turn ) {
			$text    = is_array( $turn ) ? $turn['text'] : $turn;
			$image   = is_array( $turn ) && ! empty( $turn['image'] ) ? $turn['image'] : null;
			$history[] = array( 'role' => 'user', 'content' => $text, 'img' => (bool) $image );
			// The browser sends the last 12 messages, and notes earlier photos that it does not send again.
			$out = array();
			$tail = array_slice( $history, -12 );
			foreach ( $tail as $k => $m ) {
				$c = $m['content'];
				if ( ! empty( $m['img'] ) && $k < count( $tail ) - 1 ) {
					$c .= "\n\n" . $earlier[ $lang ];
				}
				$row = array( 'role' => $m['role'], 'content' => $c );
				if ( isset( $m['sig'] ) ) {
					$row['sig'] = $m['sig'];
				}
				$out[] = $row;
			}
			$body = array( 'messages' => $out, 'lang' => $lang );
			if ( ! empty( $sc['lesson'] ) ) {
				$body['lesson'] = $sc['lesson'];
			}
			if ( $image ) {
				$body['image'] = array( 'media_type' => 'image/png', 'data' => base64_encode( file_get_contents( __DIR__ . '/fixtures/' . $image ) ) );
			}
			$GLOBALS['trial']['turn_log'] = array();
			$started = microtime( true );
			zst_lang( 'en' );
			$r = zst_rest_chat( new WP_REST_Request( $body, array( 'origin' => 'https://zornscience.org' ) ) );
			$reply = 200 === $r->status ? $r->data['reply'] : null;
			$turns[] = array(
				'student' => $text,
				'image'   => $image,
				'status'  => $r->status,
				'reply'   => $reply,
				'error'   => 200 === $r->status ? null : ( $r->data['error'] ?? '' ),
				'seconds' => round( microtime( true ) - $started, 2 ),
				'calls'   => $GLOBALS['trial']['turn_log'],
			);
			if ( null === $reply ) {
				break; // The browser would put the question back; the scenario stops here.
			}
			$history[] = array( 'role' => 'assistant', 'content' => $reply, 'sig' => $r->data['sig'] );
		}
	} catch ( TrialLimit $e ) {
		$stopped = $e->getMessage();
	}
	$results[] = array( 'id' => $sc['id'], 'mode' => $MODE, 'turns' => $turns );
	fwrite( STDERR, sprintf( "%s %s: %d turns, %d calls so far, $%.4f\n", $MODE, $sc['id'], count( $turns ), $GLOBALS['trial']['calls'], $GLOBALS['trial']['usd'] ) );
	if ( $stopped ) {
		break;
	}
}

file_put_contents(
	$OUT,
	json_encode(
		array(
			'mode'    => $MODE,
			'mock'    => $MOCK,
			'model'   => zst_defaults()['model'],
			'calls'   => $GLOBALS['trial']['calls'],
			'tokens'  => $GLOBALS['trial']['tokens'],
			'usd'     => round( $GLOBALS['trial']['usd'], 4 ),
			'stopped' => $stopped,
			'results' => $results,
		),
		JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES
	) . "\n"
);
fwrite( STDERR, $stopped ? "Stopped: $stopped\n" : "Done.\n" );
