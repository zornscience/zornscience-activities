<?php
// Tests the ZornScience Tutor daily cap alert email (1.9.8), run by tests/unit/tutor-cap-alert.test.js with `php`.
// WordPress is replaced by small stand-ins. Prints "OK n" on success; any failed check exits with status 1.

define( 'ABSPATH', __DIR__ . '/' );
define( 'HOUR_IN_SECONDS', 3600 );
define( 'DAY_IN_SECONDS', 86400 );

$GLOBALS['opts']   = array( 'admin_email' => 'admin@example.org', 'blogname' => 'Test Site' );
$GLOBALS['mails']  = array();
$GLOBALS['cache']  = array();

function plugin_dir_path( $f ) { return dirname( $f ) . '/'; }
function plugin_dir_url( $f ) { return 'http://127.0.0.1/wordpress/zornscience-tutor/'; }
function plugin_basename( $f ) { return basename( dirname( $f ) ) . '/' . basename( $f ); }
function register_activation_hook() {}
function add_action() {}
function add_filter() {}
function add_shortcode() {}
function wp_register_style() {}
function wp_register_script() {}
function get_option( $k, $d = false ) { return array_key_exists( $k, $GLOBALS['opts'] ) ? $GLOBALS['opts'][ $k ] : $d; }
function update_option( $k, $v, $a = null ) { $GLOBALS['opts'][ $k ] = $v; return true; }
function is_email( $e ) { return (bool) filter_var( $e, FILTER_VALIDATE_EMAIL ); }
function wp_specialchars_decode( $s ) { return $s; }
function wp_mail( $to, $subject, $body ) { $GLOBALS['mails'][] = compact( 'to', 'subject', 'body' ); return true; }
function wp_parse_args( $a, $d ) { return array_merge( $d, $a ); }
function wp_unslash( $v ) { return $v; }
function sanitize_text_field( $v ) { return trim( (string) $v ); }
function wp_salt() { return 'test-salt'; }
class WP_Error { function __construct( $c = '', $m = '', $d = array() ) {} }
function wp_using_ext_object_cache() { return false; }
function get_transient( $k ) { return $GLOBALS['cache'][ $k ] ?? false; }
function set_transient( $k, $v, $t ) { $GLOBALS['cache'][ $k ] = $v; return true; }

require dirname( __DIR__, 2 ) . '/wordpress/zornscience-tutor/zornscience-tutor.php';

$n = 0;
function check( $cond, $label ) {
	global $n;
	$n++;
	if ( ! $cond ) {
		fwrite( STDERR, "FAIL: $label\n" );
		exit( 1 );
	}
}

$_SERVER['REMOTE_ADDR'] = '203.0.113.7';
$s = zst_defaults();
$s['site_daily_cap']      = 10;
$s['per_visitor_hour']    = 1000;
$s['per_visitor_day']     = 1000;
check( 1 === $s['cap_alert'] && 80 === $s['cap_alert_percent'], 'alert is on at 80% by default' );

// Messages 1 to 7: no email. Message 8 is 80%: one warning.
for ( $i = 1; $i <= 7; $i++ ) {
	check( true === zst_reserve_message( $s ), "message $i allowed" );
}
check( 0 === count( $GLOBALS['mails'] ), 'no email below 80%' );
zst_reserve_message( $s );
check( 1 === count( $GLOBALS['mails'] ), 'one email at 80%' );
check( 'admin@example.org' === $GLOBALS['mails'][0]['to'], 'goes to the admin_email option' );
check( false !== strpos( $GLOBALS['mails'][0]['subject'], 'near' ), 'subject says near' );
zst_reserve_message( $s );
check( 1 === count( $GLOBALS['mails'] ), 'message 9 sends nothing more' );

// Message 10 reaches the cap: one "reached" email. Message 11 is refused and sends nothing more.
zst_reserve_message( $s );
check( 2 === count( $GLOBALS['mails'] ), 'one more email at the cap' );
check( false !== strpos( $GLOBALS['mails'][1]['subject'], 'reached' ), 'subject says reached' );
$r = zst_reserve_message( $s );
check( is_wp_error_like( $r ), 'message 11 refused' );
check( 2 === count( $GLOBALS['mails'] ), 'refused messages send nothing more' );

// Counts only: nothing identifying in the bodies.
foreach ( $GLOBALS['mails'] as $m ) {
	check( false === strpos( $m['body'] . $m['subject'], '203.0.113.7' ), 'no IP in the email' );
}

// A new day sends again; turning the alert off sends nothing.
$GLOBALS['opts']['zst_cap_alerts'] = array( 'near' => '20000101', 'reached' => '20000101' );
$GLOBALS['mails'] = array();
zst_check_cap_alerts( 10, $s );
check( 1 === count( $GLOBALS['mails'] ), 'a new day sends again' );
$GLOBALS['opts']['zst_cap_alerts'] = array();
$GLOBALS['mails'] = array();
$s['cap_alert'] = 0;
zst_check_cap_alerts( 10, $s );
check( 0 === count( $GLOBALS['mails'] ), 'alert off sends nothing' );

// A bad admin email sends nothing and does not crash.
$s['cap_alert'] = 1;
$GLOBALS['opts']['zst_cap_alerts'] = array();
$GLOBALS['opts']['admin_email'] = 'not-an-email';
zst_check_cap_alerts( 10, $s );
check( 0 === count( $GLOBALS['mails'] ), 'invalid admin email sends nothing' );

function is_wp_error_like( $r ) { return is_object( $r ); }

echo "OK $n\n";
