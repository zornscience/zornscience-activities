<?php
// Tests the ZornScience Tutor age screen on the server (1.8.0): the signed pass, /zst/v1/chat refusing requests
// without a valid one, /zst/v1/age (13 to 17 and 18 or older get a pass, Under 13 and Prefer not to answer do not),
// its rate limit on the salted daily IP hash, the Spanish messages, and that no answer is stored anywhere.
// Run by tests/unit/tutor-age.test.js with `php`. WordPress is replaced by small stand-ins that keep every option,
// transient and cache write in memory, so the test can see everything the plugin stores.
// Prints "OK n" on success; any failed check exits with status 1.

define( 'ABSPATH', __DIR__ . '/' );
define( 'HOUR_IN_SECONDS', 3600 );
define( 'DAY_IN_SECONDS', 86400 );
define( 'WP_DEBUG', true ); // So any error_log call would show up in the log file checked below.

$GLOBALS['zst_log'] = tempnam( sys_get_temp_dir(), 'zst-age-log' );
ini_set( 'error_log', $GLOBALS['zst_log'] );
ini_set( 'log_errors', '1' );

// ----- WordPress stand-ins -----
$GLOBALS['zst_store'] = array( 'options' => array(), 'transients' => array(), 'cache' => array() );
$GLOBALS['zst_api_calls'] = 0;

class WP_Error {
	private $code, $message, $data;
	public function __construct( $code = '', $message = '', $data = '' ) { $this->code = $code; $this->message = $message; $this->data = $data; }
	public function get_error_message() { return $this->message; }
	public function get_error_data() { return $this->data; }
	public function get_error_code() { return $this->code; }
}
class WP_REST_Request {
	private $json, $headers, $route;
	public function __construct( $json, $headers = array(), $route = '/zst/v1/chat' ) { $this->json = $json; $this->headers = $headers; $this->route = $route; }
	public function get_json_params() { return $this->json; }
	public function get_header( $k ) { return $this->headers[ $k ] ?? null; }
	public function get_body() { return json_encode( $this->json ); }
	public function get_route() { return $this->route; }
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
function wp_salt( $scheme = 'auth' ) { return 'test-salt-' . $scheme; }
function wp_json_encode( $v ) { return json_encode( $v, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES ); }
function home_url( $p = '' ) { return 'https://zornscience.org' . $p; }
function rest_url( $p ) { return 'https://zornscience.org/wp-json/' . $p; }
function esc_url_raw( $u ) { return $u; }
function wp_parse_url( $u, $c = -1 ) { return parse_url( $u, $c ); }
function current_time( $f ) { return gmdate( $f ); }
function get_posts() { return array(); }
function untrailingslashit( $s ) { return rtrim( $s, '/' ); }
function wp_remote_post( $url, $args ) {
	$GLOBALS['zst_api_calls']++;
	return array( 'code' => 200, 'body' => json_encode( array( 'content' => array( array( 'type' => 'text', 'text' => 'What do you think the first step is?' ) ), 'stop_reason' => 'end_turn', 'usage' => array( 'input_tokens' => 10, 'output_tokens' => 5 ) ) ) );
}
function wp_remote_retrieve_response_code( $r ) { return $r['code']; }
function wp_remote_retrieve_body( $r ) { return $r['body']; }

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
function reset_store( $settings = array() ) {
	$GLOBALS['zst_store'] = array( 'options' => array( 'zst_api_key' => 'sk-test' ), 'transients' => array(), 'cache' => array() );
	if ( $settings ) {
		$GLOBALS['zst_store']['options']['zst_settings'] = $settings;
	}
	$GLOBALS['zst_api_calls'] = 0;
}
function chat( $extra = array(), $origin = 'https://zornscience.org' ) {
	$body = array_merge( array( 'messages' => array( array( 'role' => 'user', 'content' => 'How many moles are in 18 g of water?' ) ), 'lang' => 'en' ), $extra );
	return zst_rest_chat( new WP_REST_Request( $body, array( 'origin' => $origin ) ) );
}
function age( $answer, $lang = 'en', $origin = 'https://zornscience.org' ) {
	$body = array( 'lang' => $lang );
	if ( null !== $answer ) {
		$body['answer'] = $answer;
	}
	return zst_rest_age( new WP_REST_Request( $body, array( 'origin' => $origin ), '/zst/v1/age' ) );
}
function chat_counters() {
	// The per-visitor hour and day counters and the site-wide daily counter (not the page list, zst_site_catalog).
	return array_values( preg_grep( '/^zst_(h|d|img)_|^zst_site_\d{8}$/', array_keys( $GLOBALS['zst_store']['transients'] ) ) );
}
$_SERVER['REMOTE_ADDR'] = '203.0.113.7';
$now = time();
$EN_NEED = 'Please answer the age question to use the chat.';
$ES_NEED = 'Responde la pregunta sobre tu edad para usar el chat.';

/* ----- The pass ----- */

$good = zst_age_token_make( $now );
check( 1 === preg_match( '/^1\.\d+\.[0-9a-f]{16}\.[0-9a-f]{64}$/', $good ), 'a pass has the form 1.<expiry>.<random>.<signature>' );
check( zst_age_token_ok( $good, $now ), 'a new pass is accepted' );
check( zst_age_token_make( $now ) !== zst_age_token_make( $now ), 'two passes made in the same second differ' );
list( , $exp, $nonce, $sig ) = explode( '.', $good );
check( (int) $exp === $now + 86400, 'a pass lasts 24 hours' );

// Missing.
foreach ( array( null, '', 0, array(), true, '1..' ) as $missing ) {
	check( ! zst_age_token_ok( $missing, $now ), 'a missing or empty pass is refused: ' . var_export( $missing, true ) );
}
// Bad signature: one character changed, the signature of another site, the signature of another pass, a cut signature.
$flip = substr( $sig, 0, -1 ) . ( 'a' === substr( $sig, -1 ) ? 'b' : 'a' );
check( ! zst_age_token_ok( "1.$exp.$nonce.$flip", $now ), 'a pass with one changed signature character is refused' );
$other_site = hash_hmac( 'sha256', 'zst_age|1|' . $exp . '|' . $nonce, 'another-site-salt' );
check( ! zst_age_token_ok( "1.$exp.$nonce.$other_site", $now ), 'a pass signed with another key is refused' );
list( , $exp2, $nonce2, $sig2 ) = explode( '.', zst_age_token_make( $now ) );
check( ! zst_age_token_ok( "1.$exp.$nonce.$sig2", $now ), 'the signature of another pass is refused' );
check( ! zst_age_token_ok( "1.$exp.$nonce." . substr( $sig, 0, 63 ), $now ), 'a shortened signature is refused' );
check( ! zst_age_token_ok( "1.$exp.$nonce." . strtoupper( $sig ), $now ), 'a re-cased signature is refused' );
check( ! zst_age_token_ok( "2.$exp.$nonce.$sig", $now ), 'another version number is refused' );
check( ! zst_age_token_ok( '1.' . ( $exp + 3600 ) . ".$nonce.$sig", $now ), 'a pass whose expiry was moved later is refused' );
check( ! zst_age_token_ok( "1.$exp.ffffffffffffffff.$sig", $now ), 'a pass whose random part was changed is refused' );
check( ! zst_age_token_ok( " $good", $now ) && ! zst_age_token_ok( "$good\n", $now ), 'extra characters around a pass are refused' );
check( ! zst_age_token_ok( str_repeat( 'a', 300 ), $now ), 'a very long string is refused' );
// Expired.
check( zst_age_token_ok( $good, (int) $exp - 1 ), 'a pass is still accepted one second before it runs out' );
check( ! zst_age_token_ok( $good, (int) $exp ), 'a pass is refused the second it runs out' );
check( ! zst_age_token_ok( zst_age_token_make( $now - 86401 ), $now ), 'a pass made just over 24 hours ago is refused' );
check( ! zst_age_token_ok( zst_age_token_make( $now - 2 * 86400 ), $now ), 'a pass made two days ago is refused' );
// A correctly signed pass that claims to last too long.
$far = $now + 3 * 86400;
check( ! zst_age_token_ok( "1.$far.$nonce." . zst_age_sig( (string) $far, $nonce ), $now ), 'a signed pass lasting three days is refused' );

/* ----- /zst/v1/chat needs a valid pass ----- */

reset_store();
check( 1 === zst_get_settings()['age_gate'], '"Require age screen" is on by default' );
$r = chat();
check( 403 === $r->status && true === $r->data['needsAge'] && $EN_NEED === $r->data['error'], 'chat without a pass: 403, needsAge, the English message' );
check( 0 === $GLOBALS['zst_api_calls'], 'chat without a pass: nothing is sent to Anthropic' );
check( array() === chat_counters(), 'chat without a pass: no message limit is used up' );
$r = chat( array( 'eligibility' => "1.$exp.$nonce.$flip" ) );
check( 403 === $r->status && true === $r->data['needsAge'], 'chat with a bad signature: 403, needsAge' );
$r = chat( array( 'eligibility' => zst_age_token_make( $now - 86401 ) ) );
check( 403 === $r->status && true === $r->data['needsAge'], 'chat with an expired pass: 403, needsAge' );
$r = chat( array( 'eligibility' => array( 'token' => $good ) ) );
check( 403 === $r->status, 'chat with a pass in the wrong shape: 403' );
check( 0 === $GLOBALS['zst_api_calls'] && array() === chat_counters(), 'refused chats never reach Anthropic or the limits' );
// Spanish.
$r = chat( array( 'lang' => 'es' ) );
check( 403 === $r->status && $ES_NEED === $r->data['error'], 'chat without a pass in Spanish: the Spanish message' );
// A valid pass.
$r = chat( array( 'eligibility' => zst_age_token_make() ) );
check( 200 === $r->status && 'What do you think the first step is?' === $r->data['reply'], 'chat with a valid pass is answered' );
check( 1 === $GLOBALS['zst_api_calls'], 'chat with a valid pass is sent to Anthropic once' );
check( 3 === count( chat_counters() ), 'chat with a valid pass uses up one message (so the counter checks above can see counters)' );
// "Chat enabled" still pauses the tutor, pass or not.
reset_store( array( 'enabled' => 0 ) );
$r = chat( array( 'eligibility' => zst_age_token_make() ) );
check( 503 === $r->status && 0 === $GLOBALS['zst_api_calls'], '"Chat enabled" off: 503 even with a valid pass' );
// "Require age screen" off: no pass needed.
reset_store( array( 'age_gate' => 0 ) );
$r = chat();
check( 200 === $r->status, '"Require age screen" off: chat works without a pass' );
// The pass is checked after the origin.
reset_store();
$r = chat( array( 'eligibility' => zst_age_token_make() ), 'https://example.com' );
check( 403 === $r->status && empty( $r->data['needsAge'] ), 'a request from another site is refused for that reason first' );

/* ----- /zst/v1/age ----- */

foreach ( array( '13-17', '18-plus' ) as $answer ) {
	reset_store();
	$before = time();
	$r      = age( $answer );
	check( 200 === $r->status && true === $r->data['chat'], "$answer: the chat opens" );
	check( array( 'chat', 'token', 'expires' ) === array_keys( $r->data ), "$answer: the reply holds only chat, token and expires" );
	check( zst_age_token_ok( $r->data['token'] ), "$answer: the pass is valid" );
	check( $r->data['expires'] >= $before + 86400 && $r->data['expires'] <= time() + 86400, "$answer: it lasts about 24 hours" );
	check( false === strpos( wp_json_encode( $r->data ), $answer ), "$answer: the reply does not say which range was chosen" );
	check( 200 === chat( array( 'eligibility' => $r->data['token'] ) )->status, "$answer: the pass opens the chat" );
}
// The under-13 path, and Prefer not to answer.
foreach ( array( 'under-13', 'no-answer' ) as $answer ) {
	reset_store();
	$r = age( $answer );
	check( 200 === $r->status && array( 'chat' => false ) === $r->data, "$answer: no pass, only chat: false" );
	check( 403 === chat()->status && 0 === $GLOBALS['zst_api_calls'], "$answer: the chat stays closed" );
	$es = age( $answer, 'es' );
	check( array( 'chat' => false ) === $es->data, "$answer in Spanish: no pass either" );
}
// Anything else is not an answer.
foreach ( array( null, '', '12', '13', '13 to 17', 'UNDER-13', '18-PLUS', array( '18-plus' ), 18 ) as $bad ) {
	reset_store();
	$r = age( $bad );
	check( 400 === $r->status && ! isset( $r->data['token'] ) && 'Please choose one of the options.' === $r->data['error'], 'not an answer is refused without a pass: ' . var_export( $bad, true ) );
}
reset_store();
check( 'Elige una de las opciones, por favor.' === age( 'x', 'es' )->data['error'], 'not an answer, in Spanish' );
// Origin and the pause switch.
reset_store();
$r = age( '18-plus', 'en', 'https://example.com' );
check( 403 === $r->status && ! isset( $r->data['token'] ), 'age from another site is refused without a pass' );
check( array() === $GLOBALS['zst_store']['transients'], 'age from another site uses up nothing' );
reset_store( array( 'enabled' => 0 ) );
$r = age( '18-plus' );
check( 503 === $r->status && ! isset( $r->data['token'] ), '"Chat enabled" off: the age screen gives no pass either' );

/* ----- No answer is stored on the server ----- */

// Each answer leaves exactly the same things behind (the two attempt counters), and none of them holds the answer.
$snapshots = array();
foreach ( array( 'under-13', '13-17', '18-plus', 'no-answer', 'not-an-answer' ) as $answer ) {
	reset_store();
	$before = $GLOBALS['zst_store'];
	age( $answer );
	$after = $GLOBALS['zst_store'];
	check( $before['options'] === $after['options'], "$answer: no option is written" );
	check( array() === $after['cache'], "$answer: nothing is written to the object cache" );
	$snapshots[ $answer ] = wp_json_encode( $after );
	foreach ( array( 'under-13', '13-17', '18-plus', 'no-answer', 'under', 'plus' ) as $word ) {
		check( false === stripos( $snapshots[ $answer ], $word ), "$answer: nothing stored contains \"$word\"" );
	}
	check( false === strpos( $snapshots[ $answer ], '203.0.113.7' ), "$answer: the IP address is not stored" );
}
check( 1 === count( array_unique( $snapshots ) ), 'every answer leaves the same stored state behind' );
check( 2 === count( $GLOBALS['zst_store']['transients'] ), 'an answer leaves only the hourly and daily attempt counters' );
foreach ( array_keys( $GLOBALS['zst_store']['transients'] ) as $key ) {
	check( 1 === preg_match( '/^zst_a[hd]_' . zst_visitor_id() . '_\d+$/', $key ), "counter $key is keyed by the salted daily IP hash" );
}
// The pass itself is not stored either: the server keeps no list of the passes it gave out.
reset_store();
$token = age( '18-plus' )->data['token'];
check( false === strpos( wp_json_encode( $GLOBALS['zst_store'] ), $token ) && false === strpos( wp_json_encode( $GLOBALS['zst_store'] ), substr( $token, -64 ) ), 'the pass is not stored on the server' );
check( '' === trim( (string) file_get_contents( $GLOBALS['zst_log'] ) ), 'nothing was written to the PHP error log' );

/* ----- Rate limit on the age endpoint ----- */

reset_store();
for ( $i = 1; $i <= ZST_AGE_PER_HOUR; $i++ ) {
	$r = age( 0 === $i % 2 ? 'under-13' : '18-plus' );
	if ( 200 !== $r->status ) {
		break;
	}
}
check( $i === ZST_AGE_PER_HOUR + 1, 'answers up to the hourly limit go through' );
foreach ( array( '18-plus', 'under-13', 'no-answer', 'bad' ) as $answer ) {
	$r = age( $answer );
	check( 429 === $r->status && true === $r->data['limited'] && ! isset( $r->data['token'] ), "over the limit: $answer gets 429 and no pass" );
	check( 'Too many tries for now. Please wait a while and try again.' === $r->data['error'], "over the limit: the English message ($answer)" );
}
check( 'Demasiados intentos por ahora. Espera un rato e inténtalo de nuevo.' === age( '18-plus', 'es' )->data['error'], 'over the limit: the Spanish message' );
check( ZST_AGE_PER_HOUR === zst_counter_get( 'zst_ah_' . zst_visitor_id() . '_' . gmdate( 'YmdH' ) ), 'refused tries are not counted, so the counter stays at the limit' );
// Another visitor is not affected.
$_SERVER['REMOTE_ADDR'] = '198.51.100.9';
check( 200 === age( '18-plus' )->status, 'another visitor can still answer' );
$_SERVER['REMOTE_ADDR'] = '203.0.113.7';
// The daily limit.
reset_store();
$GLOBALS['zst_store']['transients'][ 'zst_ad_' . zst_visitor_id() . '_' . gmdate( 'Ymd' ) ] = ZST_AGE_PER_DAY;
check( 429 === age( '13-17' )->status, 'over the daily limit: 429' );
check( array() === chat_counters(), 'age attempts never use up chat messages' );

/* ----- Spanish strings ----- */

zst_lang( 'es' );
foreach ( array( 'Please answer the age question to use the chat.', 'Please choose one of the options.', 'Too many tries for now. Please wait a while and try again.' ) as $en ) {
	check( zst_t( $en ) !== $en, "Spanish exists for: $en" );
	check( false === strpos( zst_t( $en ), "\u{2014}" ) && false === strpos( $en, "\u{2014}" ), "no em dash in: $en" );
}
zst_lang( 'en' );

/* ----- Settings ----- */

reset_store( array( 'model' => 'claude-haiku-5-5' ) );
check( 1 === zst_get_settings()['age_gate'], 'a site that saved settings before 1.8.0 gets the age screen on' );
check( 1 === zst_get_settings()['enabled'], '"Chat enabled" keeps its default' );

@unlink( $GLOBALS['zst_log'] );
echo "OK $n\n";
