<?php
// Tests that the ZornScience Tutor sends a daily-changing, opaque visitor ID to Anthropic as metadata.user_id,
// run by tests/unit/tutor-user-id.test.js with `php`. WordPress is replaced by small stand-ins.
// Prints "OK n" on success; any failed check exits with status 1.

define( 'ABSPATH', __DIR__ . '/' );
define( 'HOUR_IN_SECONDS', 3600 );
define( 'DAY_IN_SECONDS', 86400 );

function plugin_dir_path( $f ) { return dirname( $f ) . '/'; }
function plugin_dir_url( $f ) { return 'http://127.0.0.1/wordpress/zornscience-tutor/'; }
function plugin_basename( $f ) { return basename( dirname( $f ) ) . '/' . basename( $f ); }
function register_activation_hook() {}
function add_action() {}
function add_filter() {}
function add_shortcode() {}
function wp_register_style() {}
function wp_register_script() {}
function get_option( $k, $d = false ) { return $d; }
function wp_parse_args( $a, $d ) { return array_merge( $d, $a ); }
function wp_unslash( $v ) { return $v; }
function sanitize_text_field( $v ) { return trim( (string) $v ); }
function wp_salt() { return 'test-salt'; }
function wp_json_encode( $v ) { return json_encode( $v, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES ); }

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

$settings = array( 'model' => 'claude-haiku-5-5', 'max_tokens' => 500, 'system_prompt' => 'Be a tutor.', 'system_extra' => '' );
$messages = array( array( 'role' => 'user', 'content' => 'hi' ) );

// The request carries metadata.user_id.
$_SERVER['REMOTE_ADDR'] = '203.0.113.7';
$body = zst_build_request_body( $messages, $settings );
check( isset( $body['metadata']['user_id'] ), 'request body has metadata.user_id' );
check( array( 'user_id' ) === array_keys( $body['metadata'] ), 'metadata holds only user_id' );
$uid = $body['metadata']['user_id'];
check( 1 === preg_match( '/^[0-9a-f]{32}$/', $uid ), 'user_id is an opaque hex string' );
check( $uid === zst_anthropic_user_id(), 'user_id matches the daily hash for today' );

// Nothing identifying is in it, and nothing else about the visitor is in the request.
check( false === strpos( $uid, '203' ) && false === strpos( $uid, '113' ), 'user_id does not contain the IP' );
check( false === strpos( wp_json_encode( $body ), '203.0.113.7' ), 'the IP is not anywhere in the request body' );
check( $uid !== zst_visitor_id(), 'user_id is not the local counter key' );

// It changes from one UTC day to the next and between visitors.
check( zst_anthropic_user_id( '20261128' ) !== zst_anthropic_user_id( '20261129' ), 'differs between two UTC days for the same IP' );
check( zst_anthropic_user_id( '20261128' ) === zst_anthropic_user_id( '20261128' ), 'stable within one day for the same IP' );
$_SERVER['REMOTE_ADDR'] = '198.51.100.9';
$other = zst_anthropic_user_id();
check( $other !== $uid, 'differs between two IPs' );

// No ID available: the field is left out, never a placeholder.
unset( $_SERVER['REMOTE_ADDR'] );
check( '' === zst_anthropic_user_id(), 'no ID when the address is unavailable' );
$body = zst_build_request_body( $messages, $settings );
check( ! array_key_exists( 'metadata', $body ), 'metadata omitted when no ID can be made' );

// The rest of the request is unchanged.
$_SERVER['REMOTE_ADDR'] = '203.0.113.7';
$body = zst_build_request_body( $messages, $settings );
check( 'claude-haiku-5-5' === $body['model'] && 500 === $body['max_tokens'], 'model and max_tokens unchanged' );
check( $messages === $body['messages'], 'messages unchanged' );
check( 'ephemeral' === $body['cache_control']['type'] && 'ephemeral' === $body['system'][0]['cache_control']['type'], 'prompt caching unchanged' );
check( 1 === count( $body['system'] ), 'system prompt unchanged without extra text' );
$settings['system_extra'] = 'Reply in Spanish.';
$body = zst_build_request_body( $messages, $settings );
check( 2 === count( $body['system'] ) && 'Reply in Spanish.' === $body['system'][1]['text'], 'language note still follows the cached part' );

echo "OK $n\n";
