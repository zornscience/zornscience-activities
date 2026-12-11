<?php
// Tests for the ACT Practice History WordPress plugin, run by tests/unit/act-history.test.js with `php`.
// WordPress is replaced by small stand-ins below, and $wpdb by one backed by an in-memory SQLite database, so the
// plugin's real SQL runs. Prints "OK n" on success; any failed check exits with status 1.

define( 'ABSPATH', __DIR__ . '/' );
define( 'HOUR_IN_SECONDS', 3600 );
if ( ! defined( 'MINUTE_IN_SECONDS' ) ) {
	define( 'MINUTE_IN_SECONDS', 60 );
}
define( 'DAY_IN_SECONDS', 86400 );
define( 'ARRAY_A', 'ARRAY_A' );

$GLOBALS['zsa_options'] = array();
$GLOBALS['zsa_transients'] = array();
$GLOBALS['zsa_routes'] = array();
function add_action() {}
function add_filter() {}
function register_activation_hook() {}
function wp_next_scheduled() { return false; }
function wp_schedule_event() { $GLOBALS['zsa_scheduled'] = true; }
function delete_transient( $k ) { unset( $GLOBALS['zsa_transients'][ $k ] ); }
function register_deactivation_hook() {}
function get_option( $k, $d = false ) { return array_key_exists( $k, $GLOBALS['zsa_options'] ) ? $GLOBALS['zsa_options'][ $k ] : $d; }
function update_option( $k, $v, $autoload = null ) { $GLOBALS['zsa_options'][ $k ] = $v; return true; }
function get_transient( $k ) { return isset( $GLOBALS['zsa_transients'][ $k ] ) ? $GLOBALS['zsa_transients'][ $k ] : false; }
function set_transient( $k, $v ) { $GLOBALS['zsa_transients'][ $k ] = $v; return true; }
function wp_salt() { return isset( $GLOBALS['zsa_salt'] ) ? $GLOBALS['zsa_salt'] : 'test-salt'; }
function wp_unslash( $v ) { return $v; }
function wp_json_encode( $v ) { return json_encode( $v ); }
function sanitize_text_field( $v ) { return trim( (string) $v ); }
function register_rest_route( $ns, $route, $args ) { $GLOBALS['zsa_routes'][ $ns . $route ] = $args; }
function is_wp_error( $v ) { return $v instanceof WP_Error; }
class WP_Error {
	public $code; public $message; public $data;
	function __construct( $code, $message, $data ) { $this->code = $code; $this->message = $message; $this->data = $data; }
	function get_error_message() { return $this->message; }
}
// Roles, and what the admin pages need.
$GLOBALS['zsa_roles'] = array( 'administrator' => new Fake_Role( array( 'manage_options' => true ) ) );
class Fake_Role {
	public $capabilities;
	function __construct( $caps ) { $this->capabilities = $caps; }
	function add_cap( $cap ) { $this->capabilities[ $cap ] = true; }
	function remove_cap( $cap ) { unset( $this->capabilities[ $cap ] ); }
}
function remove_role( $name ) { unset( $GLOBALS['zsa_roles'][ $name ] ); }
function sanitize_key( $v ) { return preg_replace( '/[^a-z0-9_\-]/', '', strtolower( (string) $v ) ); }
function sanitize_textarea_field( $v ) { return trim( (string) $v ); }
function checked( $on ) { if ( $on ) { echo ' checked="checked"'; } }
function esc_textarea( $v ) { return esc_html( $v ); }
function esc_url( $v ) { return esc_attr( $v ); }
function delete_option( $k ) { unset( $GLOBALS['zsa_options'][ $k ] ); }
function get_role( $name ) { return isset( $GLOBALS['zsa_roles'][ $name ] ) ? $GLOBALS['zsa_roles'][ $name ] : null; }
function add_role( $name, $label, $caps ) { $GLOBALS['zsa_roles'][ $name ] = new Fake_Role( $caps ); $GLOBALS['zsa_role_labels'][ $name ] = $label; }
$GLOBALS['zsa_user'] = array( 'id' => 1, 'caps' => array( 'manage_options' ) );
function current_user_can( $cap ) { return in_array( $cap, $GLOBALS['zsa_user']['caps'], true ); }
function get_current_user_id() { return $GLOBALS['zsa_user']['id']; }
function wp_die( $m ) { throw new Exception( 'wp_die: ' . $m ); }
function check_admin_referer( $action ) { $GLOBALS['zsa_nonce_checked'] = $action; return 1; }
function wp_nonce_field( $action ) { echo '<input type="hidden" name="_wpnonce" value="nonce-' . $action . '">'; }
function esc_html( $v ) { return htmlspecialchars( (string) $v, ENT_QUOTES ); }
function esc_attr( $v ) { return htmlspecialchars( (string) $v, ENT_QUOTES ); }
function esc_html__( $v ) { return esc_html( $v ); }
function absint( $v ) { return abs( (int) $v ); }
class WP_REST_Response {
	public $data; public $status; public $headers = array();
	function __construct( $data, $status ) { $this->data = $data; $this->status = $status; }
	function header( $k, $v ) { $this->headers[ $k ] = $v; }
}
class Fake_Request implements ArrayAccess {
	private $params; private $json;
	function __construct( $params, $json = null ) { $this->params = $params; $this->json = $json; }
	function get_json_params() { return $this->json; }
	function offsetExists( $k ): bool { return isset( $this->params[ $k ] ); }
	function offsetGet( $k ): mixed { return $this->params[ $k ]; }
	function offsetSet( $k, $v ): void { $this->params[ $k ] = $v; }
	function offsetUnset( $k ): void { unset( $this->params[ $k ] ); }
}

// Runs, once, what a test set to happen in another request at this moment.
function zsa_run_hook( $key, $arg ) {
	if ( isset( $GLOBALS[ $key ] ) && is_callable( $GLOBALS[ $key ] ) ) {
		$f = $GLOBALS[ $key ];
		unset( $GLOBALS[ $key ] );
		$f( $arg );
	}
}

// $wpdb on SQLite. prepare() handles %s and %d the way WordPress does for these queries.
class Fake_Wpdb {
	public $prefix = 'wp_'; public $insert_id = 0; public $pdo;
	function get_charset_collate() { return ''; }
	function __construct() {
		$this->pdo = new PDO( 'sqlite::memory:' );
		$this->pdo->setAttribute( PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION );
		// MySQL's named locks, as one connection sees another's: GET_LOCK(name, 0) is 1 when taken and 0 when someone
		// else holds it ($GLOBALS['zsa_locks'] stands for the other connections).
		$GLOBALS['zsa_locks'] = array();
		// $GLOBALS['zsa_on_lock'], when set, runs once just before a lock is asked for, as another request would in
		// that moment (it is cleared first, so what it runs can take locks too).
		$this->pdo->sqliteCreateFunction( 'GET_LOCK', function ( $name ) { zsa_run_hook( 'zsa_on_lock', $name ); if ( isset( $GLOBALS['zsa_locks'][ $name ] ) ) { return 0; } $GLOBALS['zsa_locks'][ $name ] = true; return 1; }, 2 );
		$this->pdo->sqliteCreateFunction( 'RELEASE_LOCK', function ( $name ) { $had = isset( $GLOBALS['zsa_locks'][ $name ] ); unset( $GLOBALS['zsa_locks'][ $name ] ); return $had ? 1 : 0; }, 1 );
	}
	function prepare( $sql, ...$args ) {
		// Like WordPress, the values can also come as one array.
		if ( 1 === count( $args ) && is_array( $args[0] ) ) { $args = $args[0]; }
		$i = 0;
		return preg_replace_callback( '/%[sd]/', function ( $m ) use ( &$i, $args ) {
			$v = $args[ $i++ ];
			return '%d' === $m[0] ? (string) (int) $v : $this->pdo->quote( (string) $v );
		}, $sql );
	}
	function get_row( $sql, $out ) { $r = $this->pdo->query( $sql )->fetch( PDO::FETCH_ASSOC ); return $r ? $r : null; }
	function get_results( $sql, $out ) { return $this->pdo->query( $sql )->fetchAll( PDO::FETCH_ASSOC ); }
	function get_col( $sql ) { return $this->pdo->query( $sql )->fetchAll( PDO::FETCH_COLUMN, 0 ); }
	function get_var( $sql ) { return $this->pdo->query( $sql )->fetchColumn(); }
	// Like wpdb, a failed statement returns false.
	function query( $sql ) { try { return $this->pdo->exec( $sql ); } catch ( PDOException $e ) { return false; } }
	function insert( $table, $data, $formats = null ) {
		// A save paused just before its insert: $GLOBALS['zsa_before_insert'] runs once here, as another request would.
		if ( 'wp_zsa_act_attempts' === $table ) { zsa_run_hook( 'zsa_before_insert', $data['code'] ); }
		$cols = array_keys( $data );
		$st = $this->pdo->prepare( "INSERT INTO $table (" . implode( ',', $cols ) . ') VALUES (' . implode( ',', array_fill( 0, count( $cols ), '?' ) ) . ')' );
		try { $st->execute( array_values( $data ) ); } catch ( PDOException $e ) { return false; }
		$this->insert_id = (int) $this->pdo->lastInsertId();
		return 1;
	}
	function update( $table, $data, $where ) {
		$set = implode( ',', array_map( function ( $c ) { return "$c = ?"; }, array_keys( $data ) ) );
		$wh = implode( ' AND ', array_map( function ( $c ) { return "$c = ?"; }, array_keys( $where ) ) );
		$st = $this->pdo->prepare( "UPDATE $table SET $set WHERE $wh" );
		$st->execute( array_merge( array_values( $data ), array_values( $where ) ) );
		return $st->rowCount();
	}
	function delete( $table, $where ) {
		$wh = implode( ' AND ', array_map( function ( $c ) { return "$c = ?"; }, array_keys( $where ) ) );
		$st = $this->pdo->prepare( "DELETE FROM $table WHERE $wh" );
		$st->execute( array_values( $where ) );
		return $st->rowCount();
	}
}
$GLOBALS['wpdb'] = new Fake_Wpdb();
$GLOBALS['wpdb']->query( "CREATE TABLE wp_zsa_act_codes (code TEXT PRIMARY KEY, created_at TEXT NOT NULL, last_used TEXT NOT NULL, attempts INTEGER NOT NULL DEFAULT 0, pin_hash TEXT NOT NULL DEFAULT '', pin_box TEXT NOT NULL DEFAULT '', kind INTEGER NOT NULL DEFAULT 0, progress TEXT, progress_at TEXT, progress_session TEXT NOT NULL DEFAULT '', progress_seq INTEGER NOT NULL DEFAULT 0, progress_rev INTEGER NOT NULL DEFAULT 0, progress_revd INTEGER NOT NULL DEFAULT 0)" );
$GLOBALS['wpdb']->query( 'CREATE TABLE wp_zsa_act_attempts (id INTEGER PRIMARY KEY AUTOINCREMENT, code TEXT NOT NULL, created_at TEXT NOT NULL, section TEXT NOT NULL, mode TEXT NOT NULL, questions INTEGER NOT NULL, correct INTEGER NOT NULL, score INTEGER, score_low INTEGER, score_high INTEGER, seconds INTEGER NOT NULL DEFAULT 0, client_id TEXT)' );

require dirname( __DIR__, 2 ) . '/wordpress/zornscience-act-history/zornscience-act-history.php';

$checks = 0;
function check( $cond, $what ) {
	global $checks;
	$checks++;
	if ( ! $cond ) { fwrite( STDERR, "FAILED: $what\n" ); exit( 1 ); }
}
function status( $r ) { return $r instanceof WP_Error ? $r->data['status'] : $r->status; }
function reset_limits() { $GLOBALS['zsa_transients'] = array(); }
function open_code( $code, $pin ) { return zsa_act_rest_history( new Fake_Request( array( 'code' => $code ), array( 'pin' => $pin ) ) ); }
function save_to( $code, $pin, $attempt ) { return zsa_act_rest_save( new Fake_Request( array( 'code' => $code ), array_merge( $attempt, array( 'pin' => $pin ) ) ) ); }
$good = array( 'section' => 'english', 'mode' => 'full', 'questions' => 50, 'correct' => 40, 'score' => 26, 'low' => null, 'high' => null, 'seconds' => 2050 );

// Routes: new code, open (POST, so the PIN is never in a web address), save. No GET route.
zsa_act_routes();
check( 'POST' === $GLOBALS['zsa_routes']['zsa-act/v1/codes']['methods'], 'new-code route is POST' );
check( 'POST' === $GLOBALS['zsa_routes']['zsa-act/v1/codes/(?P<code>[A-Za-z0-9]{6})/open']['methods'], 'open route is POST' );
check( 'POST' === $GLOBALS['zsa_routes']['zsa-act/v1/codes/(?P<code>[A-Za-z0-9]{6})/attempts']['methods'], 'save route is POST' );
check( 'POST' === $GLOBALS['zsa_routes']['zsa-act/v1/class-lists']['methods'], 'class list route is POST' );
check( 'POST' === $GLOBALS['zsa_routes']['zsa-act/v1/codes/(?P<code>[A-Za-z0-9]{6})/progress']['methods'], 'progress route is POST' );
check( 5 === count( $GLOBALS['zsa_routes'] ), 'five routes only' );

// Code and PIN formats
check( 'K7M2QX' === zsa_act_clean_code( 'k7m2qx' ), 'lowercase is accepted' );
check( 'K7M2QX' === zsa_act_clean_code( ' K7M-2QX ' ), 'spaces and a dash are ignored' );
foreach ( array( 'K7M2Q', 'K7M2QXX', 'K7M2QO', 'K7M2Q0', 'K7M2QI', 'K7M2Q1', 'K7M2Q!', '' ) as $bad ) {
	check( null === zsa_act_clean_code( $bad ), "rejects code $bad" );
}
check( '0427' === zsa_act_clean_pin( ' 04 27 ' ), 'PIN spaces ignored, leading zero kept' );
foreach ( array( '123', '12345', 'abcd', '12.4', '', '-123' ) as $bad ) {
	check( null === zsa_act_clean_pin( $bad ), "rejects PIN $bad" );
}
$pins = array();
for ( $i = 0; $i < 2000; $i++ ) {
	$c = zsa_act_random_code();
	check( $c === zsa_act_clean_code( $c ), "random code $c is valid" );
	check( 1 !== preg_match( '/^\d+E\d+$/', $c ), "random code $c cannot be read as a number" );
	$p = zsa_act_random_pin();
	check( $p === zsa_act_clean_pin( $p ) && '0' !== $p[0], "random PIN $p is valid and does not start with 0" );
	$pins[ $p ] = true;
}
check( count( $pins ) > 1000, 'PINs vary' );

// New code: the PIN is returned once and stored only as a hash.
$r = zsa_act_rest_new_code( new Fake_Request( array() ) );
check( 201 === status( $r ), 'new code is 201' );
$code = $r->data['code'];
$pin  = $r->data['pin'];
check( null !== zsa_act_clean_pin( $pin ), 'new PIN is four digits' );
check( 'no-store, private' === $r->headers['Cache-Control'], 'responses are not cached' );
$row = zsa_act_find_code( $code );
check( null !== $row && $row['pin_hash'] !== $pin && false === strpos( $row['pin_hash'], $pin ) && password_verify( $pin, $row['pin_hash'] ), 'PIN checked against a hash' );
check( false === strpos( $row['pin_box'], $pin ) && false === strpos( base64_decode( $row['pin_box'] ), $pin ) && $pin === zsa_act_unseal_pin( $row['pin_box'] ), 'PIN kept encrypted, and an administrator can read it' );
check( 0 === (int) $row['kind'], "a student's own code" );
check( $row['pin_box'] !== zsa_act_seal_pin( $pin ), 'each sealed PIN is different' );
$GLOBALS['zsa_salt'] = 'changed';
check( null === zsa_act_unseal_pin( $row['pin_box'] ), 'with other secret keys, a PIN cannot be read' );
unset( $GLOBALS['zsa_salt'] );
foreach ( array( '', 'not base64!', base64_encode( 'short' ), base64_encode( str_repeat( 'x', 60 ) ) ) as $junk ) {
	check( null === zsa_act_unseal_pin( $junk ), 'a damaged box gives no PIN' );
}
$other = zsa_act_rest_new_code( new Fake_Request( array() ) )->data;
$wrong = $pin === '0000' ? '0001' : '0000';
while ( $wrong === $other['pin'] || $wrong === $pin ) { $wrong = str_pad( (string) ( ( (int) $wrong + 7 ) % 10000 ), 4, '0', STR_PAD_LEFT ); }

// Opening needs the matching PIN. An unknown code and a wrong PIN get the same answer.
$r = open_code( strtolower( $code ), $pin );
check( 200 === status( $r ) && $code === $r->data['code'] && array() === $r->data['attempts'], 'code and PIN open an empty history (any case)' );
check( ! isset( $r->data['pin'] ) && ! isset( $r->data['pin_hash'] ), 'the PIN is never sent back' );
$mismatch = open_code( $code, $wrong );
check( 403 === status( $mismatch ), 'wrong PIN is 403' );
$unknown = open_code( 'ZZZZZZ' === $code ? 'YYYYYY' : 'ZZZZZZ', $pin );
check( 403 === status( $unknown ) && $unknown->message === $mismatch->message && $unknown->code === $mismatch->code, 'unknown code gets the same answer as a wrong PIN' );
check( 403 === status( open_code( $code, '' ) ), 'missing PIN is 403' );
check( 403 === status( open_code( $code, 'abcd' ) ), 'malformed PIN is 403' );
check( 403 === status( open_code( $code, $other['pin'] === $pin ? $wrong : $other['pin'] ) ), "another code's PIN does not open this code" );
check( 403 === status( zsa_act_rest_history( new Fake_Request( array( 'code' => $code ), null ) ) ), 'no body is 403' );
reset_limits();

// Save: only with the matching PIN; a mistyped code or PIN never adds to someone's history.
check( 201 === status( save_to( $code, $pin, $good ) ), 'valid attempt saves' );
$mixed = array( 'section' => 'math', 'mode' => 'mixed', 'questions' => '15', 'correct' => 9, 'score' => 20, 'low' => 17, 'high' => 23, 'seconds' => 900 );
check( 201 === status( save_to( $code, $pin, $mixed ) ), 'numbers as digit strings save' );
$practice = array( 'section' => 'science', 'mode' => 'one', 'questions' => 6, 'correct' => 6, 'score' => null, 'low' => null, 'high' => null, 'seconds' => 300 );
check( 201 === status( save_to( $code, $pin, $practice ) ), 'practice without an estimate saves' );
check( 403 === status( save_to( $code, $wrong, $good ) ), 'save with the wrong PIN is 403' );
check( 403 === status( save_to( $other['code'], $pin === $other['pin'] ? $wrong : $pin, $good ) ), "save with another student's PIN is 403" );
check( 0 === count( zsa_act_attempts( $other['code'] ) ), 'nothing was added to the other code' );
$h = open_code( $code, $pin )->data['attempts'];
check( 3 === count( $h ), 'three attempts in history' );
check( 'english' === $h[0]['section'] && 26 === $h[0]['score'] && 40 === $h[0]['correct'] && null === $h[0]['low'], 'first attempt as saved, with integers' );
check( 15 === $h[1]['questions'] && 17 === $h[1]['low'] && 23 === $h[1]['high'], 'range saved' );
check( null === $h[2]['score'], 'no estimate saved as null' );
check( 1 === preg_match( '/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/', $h[0]['date'] ), 'dates are ISO UTC' );
check( 3 === (int) zsa_act_find_code( $code )['attempts'], 'attempt count kept' );
reset_limits();

// A practice in progress: saved under the code with its PIN, returned when the code is opened, cleared with null.
function progress_to( $code, $pin, $progress ) { return zsa_act_rest_progress( new Fake_Request( array( 'code' => $code ), array( 'pin' => $pin, 'progress' => $progress ) ) ); }
reset_limits();
check( null === open_code( $code, $pin )->data['progress'], 'no progress at first' );
$mid = array( 'v' => 1, 'section' => array( 'key' => 'math', 'mode' => 'full', 'units' => array( 'm-linear-1', 'm-powers-1' ), 'answers' => array( '1' => 2 ), 'flags' => array( 2 ), 'cur' => 1, 'elapsed' => 640, 'warned' => false, 'timeUp' => false ) );
$r = progress_to( strtolower( $code ), $pin, $mid );
check( 200 === status( $r ) && true === $r->data['saved'] && 'no-store, private' === $r->headers['Cache-Control'], 'progress saves (any case)' );
$back = open_code( $code, $pin )->data['progress'];
check( 1 === preg_match( '/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/', $back['saved'] ), 'opening returns when it was saved' );
unset( $back['saved'] );
check( $mid === $back, 'opening returns the progress as saved' );
check( 403 === status( progress_to( $code, $wrong, array( 'v' => 1, 'section' => array() ) ) ), 'a wrong PIN cannot save progress' );
check( 403 === status( progress_to( $other['code'], $pin === $other['pin'] ? $wrong : $pin, $mid ) ) && null === open_code( $other['code'], $other['pin'] )->data['progress'], "another code's PIN saves nothing" );
reset_limits();
$bad = array(
	'not an object' => 'text',
	'a list'        => array( 1, 2 ),
	'no version'    => array( 'section' => array() ),
	'version 2'     => array( 'v' => 2, 'section' => array() ),
	'nothing in it' => array( 'v' => 1 ),
	'extra key'     => array( 'v' => 1, 'section' => array(), 'name' => 'Sam' ),
	'too big'       => array( 'v' => 1, 'section' => array( 'units' => array_fill( 0, 3000, 'm-linear-12' ) ) ),
);
$sec = $mid['section'];
$bad['free text in a section']    = array( 'v' => 1, 'section' => $sec + array( 'note' => 'Sam Smith, period 3' ) );
$bad['free text as an answer']    = array( 'v' => 1, 'section' => array_merge( $sec, array( 'answers' => array( '1' => 'Sam Smith' ) ) ) );
$bad['an object as a unit']       = array( 'v' => 1, 'section' => array_merge( $sec, array( 'units' => array( array( 'name' => 'Sam' ) ) ) ) );
$bad['a spaced text as a unit']   = array( 'v' => 1, 'section' => array_merge( $sec, array( 'units' => array( 'Sam Smith, period 3' ) ) ) );
$bad['an unknown mode']           = array( 'v' => 1, 'section' => array_merge( $sec, array( 'mode' => 'Sam' ) ) );
$bad['a full with an extra key']  = array( 'v' => 1, 'full' => array( 'keys' => array( 'math' ), 'sets' => array( 'math' => array( 'm-linear-1' ) ), 'done' => array(), 'next' => 1, 'name' => 'Sam' ) );
$bad['a done section with text']  = array( 'v' => 1, 'full' => array( 'keys' => array( 'math' ), 'sets' => array( 'math' => array( 'm-linear-1' ) ), 'done' => array( $sec + array( 'note' => 'x' ) ), 'next' => 1 ) );
foreach ( $bad as $why => $p ) {
	check( 400 === status( progress_to( $code, $pin, $p ) ), "refuses progress: $why" );
}
check( 400 === status( zsa_act_rest_progress( new Fake_Request( array( 'code' => $code ), array( 'pin' => $pin ) ) ) ), 'refuses a body with no progress' );
// A full ACT between sections, with a finished section and a pending result, is stored as sent (allowlisted fields only).
$full = array( 'v' => 1, 'full' => array( 'keys' => array( 'english', 'math' ), 'withScience' => false, 'sets' => array( 'english' => array( 'e-1', 'e-2' ), 'math' => array( 'm-linear-1' ) ),
	'done' => array( $sec ), 'next' => 1, 'section' => null ) );
check( 200 === status( progress_to( $code, $pin, $full ) ), 'a full ACT in progress saves' );
$kept_full = open_code( $code, $pin )->data['progress'];
unset( $kept_full['saved'] );
check( $full === $kept_full, 'a full ACT in progress is returned as saved' );
progress_to( $code, $pin, $mid );
$kept = open_code( $code, $pin )->data['progress'];
unset( $kept['saved'] );
check( $mid === $kept, 'refused saves leave the saved progress alone' );
check( 200 === status( progress_to( $code, $pin, null ) ) && null === open_code( $code, $pin )->data['progress'], 'null clears the progress' );
progress_to( $code, $pin, $mid );
$GLOBALS['wpdb']->query( "UPDATE wp_zsa_act_codes SET progress_at = '" . gmdate( 'Y-m-d H:i:s', time() - 8 * DAY_IN_SECONDS ) . "' WHERE code = '$code'" );
check( null === open_code( $code, $pin )->data['progress'], 'progress older than 7 days is not offered' );
progress_to( $code, $pin, null );
// Progress saves have their own hourly limit per network address, apart from saved scores.
reset_limits();
update_option( 'zsa_act_settings', array( 'limit_progress' => 2 ) );
check( 200 === status( progress_to( $code, $pin, $mid ) ) && 200 === status( progress_to( $code, $pin, $mid ) ), 'two progress saves' );
check( 429 === status( progress_to( $code, $pin, $mid ) ), 'the third in an hour is 429' );
check( 201 === status( save_to( $code, $pin, $good ) ), 'saving a score is not affected' );
update_option( 'zsa_act_settings', array() );
progress_to( $code, $pin, null );

// Ordered saves: session is one page load, seq counts its saves. An older save of the same page that arrives late is
// not applied (it once replaced newer answers, or undid a clear); a save from another page load always is.
reset_limits();
function ordered( $code, $pin, $progress, $session, $seq ) {
	return zsa_act_rest_progress( new Fake_Request( array( 'code' => $code ), array( 'pin' => $pin, 'progress' => $progress, 'session' => $session, 'seq' => $seq ) ) );
}
function saved_progress( $code, $pin ) { $p = open_code( $code, $pin )->data['progress']; if ( is_array( $p ) ) { unset( $p['saved'] ); } return $p; }
$newer = $mid;
$newer['section']['cur'] = 3;
$newer['section']['answers'] = array( '1' => 2, '2' => 0, '3' => 1 );
$r = ordered( $code, $pin, $mid, 'pageAAAA1111', 1 );
check( 200 === status( $r ) && true === $r->data['saved'], 'an ordered save is applied' );
check( true === ordered( $code, $pin, $newer, 'pageAAAA1111', 3 )->data['saved'] && $newer === saved_progress( $code, $pin ), 'a newer save replaces it' );
$r = ordered( $code, $pin, $mid, 'pageAAAA1111', 2 );
check( 200 === status( $r ) && false === $r->data['saved'] && true === $r->data['stale'], 'an older save of the same page that arrives late is not applied' );
check( $newer === saved_progress( $code, $pin ), 'the newer progress is kept' );
check( false === ordered( $code, $pin, $newer, 'pageAAAA1111', 3 )->data['saved'], 'the same save number again is not applied' );
check( 200 === status( ordered( $code, $pin, null, 'pageAAAA1111', 4 ) ) && null === saved_progress( $code, $pin ), 'a clear is an ordered save too' );
check( true === ordered( $code, $pin, $newer, 'pageAAAA1111', 3 )->data['stale'] && null === saved_progress( $code, $pin ), 'a late save cannot undo a clear' );
check( true === ordered( $code, $pin, $mid, 'pageBBBB2222', 1 )->data['saved'] && $mid === saved_progress( $code, $pin ), 'another page load (tab or device) is applied: the latest save wins' );
check( true === ordered( $code, $pin, $newer, 'pageAAAA1111', 5 )->data['saved'] && $newer === saved_progress( $code, $pin ), 'and the first page again after it' );
check( true === progress_to( $code, $pin, $mid )->data['saved'] && $mid === saved_progress( $code, $pin ), 'a save without session and seq (an older page) is applied' );
check( true === ordered( $code, $pin, $newer, 'pageAAAA1111', 1 )->data['saved'], 'after it, any ordered save is applied' );
reset_limits();
foreach ( array(
	'a short session id'       => array( 'abc', 1 ),
	'a session id with dashes' => array( 'page-AAAA-11', 1 ),
	'no save number'           => array( 'pageAAAA1111', null ),
	'save number 0'            => array( 'pageAAAA1111', 0 ),
	'save number as text'      => array( 'pageAAAA1111', '7' ),
) as $why => $o ) {
	$body = array( 'pin' => $pin, 'progress' => $mid, 'session' => $o[0] );
	if ( null !== $o[1] ) { $body['seq'] = $o[1]; }
	check( 400 === status( zsa_act_rest_progress( new Fake_Request( array( 'code' => $code ), $body ) ) ), "refuses ordering: $why" );
}
// Revisions: every write raises the code's revision, and a page load that has not seen the latest one cannot write.
reset_limits();
progress_to( $code, $pin, null );
function revised( $code, $pin, $progress, $session, $seq, $rev ) {
	return zsa_act_rest_progress( new Fake_Request( array( 'code' => $code ), array( 'pin' => $pin, 'progress' => $progress, 'session' => $session, 'seq' => $seq, 'rev' => $rev ) ) );
}
$r0 = open_code( $code, $pin )->data['rev'];
check( is_int( $r0 ), 'the open route returns the revision' );
$a = revised( $code, $pin, $mid, 'tabAAAA1111', 1, $r0 );
check( true === $a->data['saved'] && $a->data['rev'] === $r0 + 1, 'a save at the current revision applies and returns the next one' );
$a2 = revised( $code, $pin, $newer, 'tabAAAA1111', 2, $r0 );
check( true === $a2->data['saved'] && $a2->data['rev'] === $r0 + 2, 'the same page can send a second save before it has seen the first answer' );
$b = revised( $code, $pin, $mid, 'tabBBBB2222', 1, $r0 );
check( false === $b->data['saved'] && true === $b->data['stale'] && true === $b->data['superseded'] && $b->data['rev'] === $r0 + 2, 'another page load at an older revision is refused as superseded' );
check( $newer === saved_progress( $code, $pin ), 'and the newer progress is kept' );
$c = revised( $code, $pin, null, 'tabAAAA1111', 3, $r0 + 2 );
check( $c->data['rev'] === $r0 + 3, 'a clear raises the revision too' );
$d = revised( $code, $pin, $mid, 'tabBBBB2222', 2, $r0 );
check( true === $d->data['superseded'] && null === saved_progress( $code, $pin ), 'an older tab cannot bring back a practice another tab cleared' );
$e = revised( $code, $pin, $mid, 'tabBBBB2222', 3, $r0 + 3 );
check( true === $e->data['saved'] && $mid === saved_progress( $code, $pin ), 'a tab that has seen the latest revision (it opened the code again) can write' );
$f = revised( $code, $pin, $newer, 'tabAAAA1111', 4, $r0 + 3 );
check( true === $f->data['superseded'] && $mid === saved_progress( $code, $pin ), 'and the first tab is now the older one' );
// A tab left open from before the update (ACT Practice 1.11.4: session and seq, no rev) cannot write over progress
// that a page with rev saved or cleared. In 1.6.0 it brought back a practice the updated tab had cleared.
$g = ordered( $code, $pin, $newer, 'tabCCCC3333', 1 );
check( false === $g->data['saved'] && true === $g->data['stale'] && true === $g->data['superseded'] && $g->data['rev'] === $r0 + 4, 'a page without a revision cannot overwrite progress a page with one saved' );
check( $mid === saved_progress( $code, $pin ), 'and the updated tab\'s progress is kept' );
$h = revised( $code, $pin, null, 'tabBBBB2222', 4, $r0 + 4 );
check( false === $h->data['saved'] && $h->data['rev'] === $r0 + 5 && null === saved_progress( $code, $pin ), 'the updated tab clears the practice' );
$g2 = ordered( $code, $pin, $mid, 'tabCCCC3333', 2 );
check( true === $g2->data['superseded'] && null === saved_progress( $code, $pin ), 'a legacy autosave cannot bring back a practice the updated tab cleared' );
check( true === progress_to( $code, $pin, $mid )->data['superseded'] && null === saved_progress( $code, $pin ), 'nor can a page from before 1.5.0 (no session)' );
$i = revised( $code, $pin, $mid, 'tabDDDD4444', 1, $r0 + 5 );
check( true === $i->data['saved'] && $mid === saved_progress( $code, $pin ), 'the legacy tab, reloaded as the current page, opens the latest revision and saves' );
// While only pages without rev have written (a plugin update before the page update), they save among themselves.
$GLOBALS['wpdb']->query( "UPDATE wp_zsa_act_codes SET progress = NULL, progress_revd = 0 WHERE code = '$code'" );
check( true === ordered( $code, $pin, $mid, 'tabEEEE5555', 1 )->data['saved'] && true === ordered( $code, $pin, $newer, 'tabFFFF6666', 1 )->data['saved'] && $newer === saved_progress( $code, $pin ), 'pages without a revision save as in 1.5.0 when no page with one has written' );
check( true === progress_to( $code, $pin, $mid )->data['saved'] && $mid === saved_progress( $code, $pin ), 'and so does a page from before 1.5.0' );
check( 400 === status( zsa_act_rest_progress( new Fake_Request( array( 'code' => $code ), array( 'pin' => $pin, 'progress' => $mid, 'rev' => 1 ) ) ) ), 'a revision without a session is refused' );
check( 400 === status( revised( $code, $pin, $mid, 'tabAAAA1111', 9, -1 ) ) && 400 === status( revised( $code, $pin, $mid, 'tabAAAA1111', 9, '2' ) ), 'a revision must be a whole number from 0' );
progress_to( $code, $pin, null );
// A database error is reported, not taken as saved.
$GLOBALS['wpdb']->query( "CREATE TRIGGER fail_seq BEFORE UPDATE ON wp_zsa_act_codes WHEN NEW.progress_seq = 99 BEGIN SELECT RAISE(ABORT, 'no'); END" );
check( 500 === status( ordered( $code, $pin, $mid, 'pageCCCC3333', 99 ) ), 'a failed progress write is a 500' );
$GLOBALS['wpdb']->query( 'DROP TRIGGER fail_seq' );
progress_to( $code, $pin, null );

// Pending results: a finished result whose save the page has not had confirmed rides in the progress, alone or with
// the next section, until the page sends it again.
reset_limits();
$one = array( 'id' => 'resAAAA1111', 'attempt' => $good );
check( true === progress_to( $code, $pin, array( 'v' => 1, 'pending' => array( $one ) ) )->data['saved'], 'progress with only a pending result saves' );
check( array( 'v' => 1, 'pending' => array( $one ) ) === saved_progress( $code, $pin ), 'and comes back when the code is opened' );
check( true === progress_to( $code, $pin, array_merge( $mid, array( 'pending' => array( $one, array( 'id' => 'resBBBB2222', 'attempt' => $good ) ) ) ) )->data['saved'], 'a section and pending results save together' );
reset_limits();
$bad_pending = array(
	'an empty list'         => array( 'v' => 1, 'pending' => array() ),
	'not a list'            => array( 'v' => 1, 'pending' => array( 'a' => $one ) ),
	'a short id'            => array( 'v' => 1, 'pending' => array( array( 'id' => 'r1', 'attempt' => $good ) ) ),
	'a bad attempt'         => array( 'v' => 1, 'pending' => array( array( 'id' => 'resAAAA1111', 'attempt' => array_merge( $good, array( 'section' => 'art' ) ) ) ) ),
	'an extra key'          => array( 'v' => 1, 'pending' => array( array_merge( $one, array( 'name' => 'Sam' ) ) ) ),
	'more than ten results' => array( 'v' => 1, 'pending' => array_fill( 0, 11, $one ) ),
);
foreach ( $bad_pending as $why => $p ) {
	check( 400 === status( progress_to( $code, $pin, $p ) ), "refuses pending results: $why" );
}
progress_to( $code, $pin, null );

// A result saved with an id is recorded once, so a retry after a lost response, or a pending result sent again, is
// not a second attempt.
reset_limits();
$before = count( zsa_act_attempts( $code ) );
check( 201 === status( save_to( $code, $pin, array_merge( $good, array( 'id' => 'resOnce1234' ) ) ) ), 'a result with an id saves' );
$r = save_to( $code, $pin, array_merge( $good, array( 'id' => 'resOnce1234' ) ) );
check( 200 === status( $r ) && true === $r->data['saved'] && true === $r->data['again'], 'the same id again is taken as already saved' );
check( $before + 1 === count( zsa_act_attempts( $code ) ) && $before + 1 === (int) zsa_act_find_code( $code )['attempts'], 'and recorded once' );
check( 201 === status( save_to( $code, $pin, array_merge( $good, array( 'id' => 'resTwice567' ) ) ) ) && $before + 2 === count( zsa_act_attempts( $code ) ), 'another id is another attempt' );
check( 400 === status( save_to( $code, $pin, array_merge( $good, array( 'id' => 'r!' ) ) ) ), 'refuses a bad result id' );
// Saves for one code run one at a time under a named lock, so an overlapping retry cannot add a second row. While
// another save holds it (and keeps it past the wait), this one is 503, a retryable answer, and records nothing.
$save_lock = 'zsa_act_sv_' . substr( hash( 'sha256', $code ), 0, 32 );
$GLOBALS['zsa_locks'][ $save_lock ] = true;
$r = save_to( $code, $pin, array_merge( $good, array( 'id' => 'resLocked99' ) ) );
check( 503 === status( $r ) && 'zsa_act_saving' === $r->code && $before + 2 === count( zsa_act_attempts( $code ) ) && $before + 2 === (int) zsa_act_find_code( $code )['attempts'], 'a save while another holds the code is 503 and records nothing' );
unset( $GLOBALS['zsa_locks'][ $save_lock ] );
$r = save_to( $code, $pin, array_merge( $good, array( 'id' => 'resTwice567' ) ) );
check( 200 === status( $r ) && true === $r->data['again'] && array() === $GLOBALS['zsa_locks'], 'after it, a retry is found as saved, and the lock is released (also on an early answer)' );
check( 201 === status( save_to( $code, $pin, $good ) ) && $before + 3 === count( zsa_act_attempts( $code ) ), 'a result without an id (an older page) saves as before' );
// Leave the code's attempts as they were for the checks that follow.
$GLOBALS['wpdb']->query( "DELETE FROM wp_zsa_act_attempts WHERE code = '$code' AND id IN (SELECT id FROM wp_zsa_act_attempts WHERE code = '$code' ORDER BY id DESC LIMIT 3)" );
$GLOBALS['wpdb']->query( "UPDATE wp_zsa_act_codes SET attempts = attempts - 3 WHERE code = '$code'" );
check( $before === count( zsa_act_attempts( $code ) ), 'the test attempts are removed' );
$GLOBALS['wpdb']->query( "DELETE FROM wp_zsa_act_attempts WHERE code = '$code' AND id = (SELECT MAX(id) FROM wp_zsa_act_attempts)" );
$GLOBALS['wpdb']->query( "UPDATE wp_zsa_act_codes SET attempts = 3 WHERE code = '$code'" );
reset_limits();

// Validation
$cases = array(
	'unknown section'   => array( 'section' => 'art' ),
	'unknown mode'      => array( 'mode' => 'quiz' ),
	'more correct'      => array( 'correct' => 51 ),
	'score too high'    => array( 'score' => 37 ),
	'score zero'        => array( 'score' => 0 ),
	'backward range'    => array( 'low' => 20, 'high' => 18 ),
	'fraction'          => array( 'questions' => 12.5 ),
	'negative seconds'  => array( 'seconds' => -1 ),
	'missing questions' => array( 'questions' => null ),
	'text number'       => array( 'correct' => 'ten' ),
);
foreach ( $cases as $name => $change ) {
	check( 400 === status( save_to( $code, $pin, array_merge( $good, $change ) ) ), "rejects $name" );
}
check( 403 === status( zsa_act_rest_save( new Fake_Request( array( 'code' => $code ), 'not an object' ) ) ), 'rejects a non-object (no PIN)' );
check( 3 === count( zsa_act_attempts( $code ) ), 'rejected attempts are not saved' );

// Limit on saved attempts per code
$GLOBALS['wpdb']->query( "UPDATE wp_zsa_act_codes SET attempts = 1000 WHERE code = '$code'" );
check( 409 === status( save_to( $code, $pin, $good ) ), 'full code is 409' );
$GLOBALS['wpdb']->query( "UPDATE wp_zsa_act_codes SET attempts = 3 WHERE code = '$code'" );

// Wrong PINs lock a code for an hour after 10 tries, even with the right PIN; other codes are not affected.
reset_limits();
update_option( 'zsa_act_settings', array( 'limit_lookup' => 1000, 'limit_save' => 1000 ) );
for ( $i = 0; $i < 10; $i++ ) {
	check( 403 === status( open_code( $code, $wrong ) ), "wrong PIN $i" );
}
check( 429 === status( open_code( $code, $pin ) ), 'locked after 10 wrong PINs, even with the right one' );
check( 429 === status( save_to( $code, $pin, $good ) ), 'saving is locked too' );
check( 200 === status( open_code( $other['code'], $other['pin'] ) ), 'another code still opens' );
reset_limits();
check( 200 === status( open_code( $code, $pin ) ), 'opens again after the hour' );

// Rate limits per network address, and the off switch
reset_limits();
update_option( 'zsa_act_settings', array( 'limit_lookup' => 3 ) );
for ( $i = 0; $i < 3; $i++ ) {
	check( 200 === status( open_code( $code, $pin ) ), "lookup $i allowed" );
}
check( 429 === status( open_code( $code, $pin ) ), 'fourth lookup in an hour is 429' );
check( 201 === status( save_to( $code, $pin, $good ) ), 'saves have their own limit' );
// Counters belong to one clock hour: last hour's full counter does not block this hour (a busy school address once
// stayed blocked, because each write restarted the counter's one-hour expiry).
$hour = gmdate( 'YmdH' );
foreach ( $GLOBALS['zsa_transients'] as $k => $v ) {
	if ( 0 === strpos( $k, 'zsa_act_rl_' ) ) {
		check( false !== strpos( $k, '_' . $hour . '_' ), 'a counter name has the current hour' );
		unset( $GLOBALS['zsa_transients'][ $k ] );
		$GLOBALS['zsa_transients'][ str_replace( '_' . $hour . '_', '_' . gmdate( 'YmdH', time() - 3600 ) . '_', $k ) ] = $v;
	}
}
check( 200 === status( open_code( $code, $pin ) ), "last hour's full counter does not block a lookup" );
foreach ( array_keys( $GLOBALS['zsa_transients'] ) as $k ) {
	check( false === strpos( $k, '127.0.0.1' ), 'the address is not in a counter name' );
}
reset_limits();
update_option( 'zsa_act_settings', array( 'enabled' => 0 ) );
check( 503 === status( zsa_act_rest_new_code( new Fake_Request( array() ) ) ), 'off: new code is 503' );
check( 503 === status( open_code( $code, $pin ) ), 'off: open is 503' );
update_option( 'zsa_act_settings', array() );

// Allowed sites
check( zsa_act_origin_allowed( 'https://activities.zornscience.org' ), 'ACT site allowed' );
check( zsa_act_origin_allowed( 'https://activities.zornscience.org/' ), 'trailing slash allowed' );
check( ! zsa_act_origin_allowed( 'https://evil.example' ), 'other sites not allowed' );
check( ! zsa_act_origin_allowed( 'https://activities.zornscience.org.evil.example' ), 'look-alike not allowed' );
check( ! zsa_act_origin_allowed( '' ) && ! zsa_act_origin_allowed( null ), 'no origin not allowed' );
update_option( 'zsa_act_settings', array( 'origins' => "https://activities.zornscience.org\nhttp://127.0.0.1:4173" ) );
check( zsa_act_origin_allowed( 'http://127.0.0.1:4173' ), 'second listed site allowed' );
update_option( 'zsa_act_settings', array() );

// Purging codes inactive for a year (the default), with their PINs and scores
reset_limits();
check( 365 === zsa_act_settings()['retention_days'], 'default is a year' );
$old = zsa_act_rest_new_code( new Fake_Request( array() ) )->data;
save_to( $old['code'], $old['pin'], $good );
$year = gmdate( 'Y-m-d H:i:s', time() - 366 * DAY_IN_SECONDS );
$recent = gmdate( 'Y-m-d H:i:s', time() - 364 * DAY_IN_SECONDS );
$GLOBALS['wpdb']->query( "UPDATE wp_zsa_act_codes SET last_used = '$year' WHERE code = '{$old['code']}'" );
$GLOBALS['wpdb']->query( "UPDATE wp_zsa_act_codes SET last_used = '$recent' WHERE code = '{$other['code']}'" );
check( array( $old['code'] ) === zsa_act_inactive_codes(), 'only the code unused for over a year is inactive' );
check( 1 === zsa_act_cleanup(), 'purge removes one code' );
check( null === zsa_act_find_code( $old['code'] ) && 0 === count( zsa_act_attempts( $old['code'] ) ), 'the inactive code, its PIN and its scores are gone' );
check( 403 === status( open_code( $old['code'], $old['pin'] ) ), 'a purged code no longer opens' );
check( null !== zsa_act_find_code( $code ) && null !== zsa_act_find_code( $other['code'] ), 'codes used within the year are kept' );
check( 0 === zsa_act_cleanup(), 'nothing left to purge' );

// Upgrading from 1.0.0: the tables are updated (the PIN column) and a saved 400-day setting becomes a year.
update_option( 'zsa_act_db_version', '1.0.0' );
update_option( 'zsa_act_settings', array( 'retention_days' => 400, 'origins' => 'https://activities.zornscience.org' ) );
$GLOBALS['zsa_dbdelta'] = array();
zsa_act_maybe_upgrade();
check( 2 === count( $GLOBALS['zsa_dbdelta'] ) && false !== strpos( $GLOBALS['zsa_dbdelta'][0], 'pin_hash varchar(255)' ), 'upgrade runs dbDelta with the PIN column' );
check( ZSA_ACT_VERSION === get_option( 'zsa_act_db_version' ) && 365 === zsa_act_settings()['retention_days'], 'upgrade records the version and moves 400 days to a year' );
$GLOBALS['zsa_dbdelta'] = array();
zsa_act_maybe_upgrade();
check( array() === $GLOBALS['zsa_dbdelta'], 'no second upgrade' );
update_option( 'zsa_act_settings', array( 'retention_days' => 200 ) );
update_option( 'zsa_act_db_version', '1.0.0' );
zsa_act_maybe_upgrade();
check( 200 === zsa_act_settings()['retention_days'], 'a setting someone chose is kept' );
update_option( 'zsa_act_settings', array() );

// Upgrading from 1.2.0: its teacher role goes, request limits it saved give way to the new defaults, and the counts of
// codes issued start from the codes already stored.
$GLOBALS['zsa_roles']['zsa_act_teacher'] = new Fake_Role( array( 'read' => true, 'zsa_act_class_lists' => true ) );
get_role( 'administrator' )->add_cap( 'zsa_act_class_lists' );
update_option( 'zsa_act_db_version', '1.2.0' );
update_option( 'zsa_act_settings', array( 'enabled' => 1, 'origins' => 'https://activities.zornscience.org', 'retention_days' => 365, 'pin_tries' => 10, 'limit_new' => 20, 'limit_lookup' => 60, 'limit_save' => 120, 'limit_class' => 500 ) );
delete_option( 'zsa_act_stats' );
zsa_act_maybe_upgrade();
check( null === get_role( 'zsa_act_teacher' ) && empty( get_role( 'administrator' )->capabilities['zsa_act_class_lists'] ), 'the 1.2.0 teacher role is removed' );
check( ! empty( get_role( 'administrator' )->capabilities['manage_options'] ), 'administrators keep their own capabilities' );
check( array( 'enabled', 'origins', 'retention_days' ) === array_keys( get_option( 'zsa_act_settings' ) ), 'saved request limits are dropped' );
check( 100 === zsa_act_settings()['limit_new'] && 300 === zsa_act_settings()['limit_lookup'] && 600 === zsa_act_settings()['limit_save'], 'the new request limits apply' );
$stored = (int) $GLOBALS['wpdb']->get_var( 'SELECT COUNT(*) FROM wp_zsa_act_codes' );
check( $stored === zsa_act_stats()['student'] && 0 === zsa_act_stats()['class'] && '' !== zsa_act_stats()['since'], 'codes issued are counted from the stored codes' );
check( 1 === preg_match( '/KEY created_at \(created_at\)/', $GLOBALS['zsa_dbdelta'][0] ) && false !== strpos( $GLOBALS['zsa_dbdelta'][0], 'pin_box varchar(255)' ) && false !== strpos( $GLOBALS['zsa_dbdelta'][0], 'kind tinyint(1)' ), 'upgrade adds the new columns and the date index' );
update_option( 'zsa_act_settings', array() );

// Counts of codes issued go up with each new code.
reset_limits();
$st = zsa_act_stats();
zsa_act_rest_new_code( new Fake_Request( array() ) );
check( $st['student'] + 1 === zsa_act_stats()['student'], 'a new code is counted' );

// Class sets from the ACT Practice page: POST /class-lists with {count, name}.
function class_set( $body ) { return zsa_act_rest_class_list( new Fake_Request( array(), $body ) ); }
function code_count() { return (int) $GLOBALS['wpdb']->get_var( 'SELECT COUNT(*) FROM wp_zsa_act_codes' ); }
reset_limits();
$before = code_count();
check( 50 === zsa_act_settings()['class_max'], 'class sets are up to 50 students by default' );
foreach ( array( array(), array( 'count' => 0 ), array( 'count' => -3 ), array( 'count' => 51 ), array( 'count' => 2.5 ), array( 'count' => 'ten' ), array( 'count' => array( 5 ) ) ) as $bad ) {
	$r = class_set( $bad );
	check( 400 === status( $r ) && 'Choose from 1 to 50 students.' === $r->message && 50 === $r->data['max'], 'refuses a class set of ' . json_encode( $bad ) );
}
check( 400 === status( zsa_act_rest_class_list( new Fake_Request( array(), 'not an object' ) ) ), 'refuses a body that is not an object' );
check( $before === code_count(), 'refused class sets make no codes' );
$st = zsa_act_stats();
$r  = class_set( array( 'count' => 25, 'name' => 'Period 3 (Room 204)' ) );
check( 201 === status( $r ) && 'no-store, private' === $r->headers['Cache-Control'], 'class set of 25 is 201, not cached' );
$list = $r->data['codes'];
check( 25 === count( $list ) && 25 === count( array_unique( array_column( $list, 'code' ) ) ), '25 different codes' );
check( $before + 25 === code_count(), 'class set saved 25 codes' );
check( $st['class'] + 25 === zsa_act_stats()['class'] && $st['lists'] + 1 === zsa_act_stats()['lists'] && $st['student'] === zsa_act_stats()['student'], 'class set counted as 25 codes in 1 set' );
check( 1 === preg_match( '/^act-class-codes-period-3-room-204-\d{4}-\d\d-\d\d$/', $r->data['file'] ), 'file name from the class name: ' . $r->data['file'] );
check( zsa_act_class_csv( $list ) === $r->data['csv'], 'the CSV file is in the response' );
$pdf = base64_decode( $r->data['pdf'], true );
check( false !== $pdf && 0 === strpos( $pdf, '%PDF-1.4' ) && false !== strpos( $pdf, '(Period 3 \\(Room 204\\)) Tj' ), 'the PDF is in the response, with the class name' );
update_option( 'zsa_act_settings', array( 'limit_lookup' => 1000 ) );
foreach ( $list as $r ) {
	check( $r['pin'] === zsa_act_clean_pin( $r['pin'] ) && '0' !== $r['pin'][0], 'class PIN is four digits, not starting with 0' );
	$row = zsa_act_find_code( $r['code'] );
	check( 1 === (int) $row['kind'] && password_verify( $r['pin'], $row['pin_hash'] ) && $r['pin'] === zsa_act_unseal_pin( $row['pin_box'] ), 'class code saved with its PIN' );
	check( 200 === status( open_code( $r['code'], $r['pin'] ) ), 'each class code opens with its own PIN' );
}
check( 403 === status( open_code( $list[0]['code'], $list[1]['pin'] === $list[0]['pin'] ? $wrong : $list[1]['pin'] ) ), "a classmate's PIN does not open a code" );
update_option( 'zsa_act_settings', array() );
check( 201 === status( class_set( array( 'count' => '3', 'name' => array( 'x' ) ) ) ), 'a count as digits is fine, and a strange name is ignored' );

// A request id (ACT Practice 1.11.6): the same id gets the same set back, with the same PINs, without making or counting
// another and without using the hourly limit; a different id makes a new set; one still being made is 409.
reset_limits();
$before = code_count();
$st     = zsa_act_stats();
$first  = class_set( array( 'count' => 3, 'name' => 'Period 5', 'request' => 'b7f3c1d2e4a5968778695a4b3c2d1e0f' ) );
check( 201 === status( $first ) && false === $first->data['again'], 'a class set with a request id is made' );
for ( $i = 0; $i < 6; $i++ ) {
	$again = class_set( array( 'count' => 3, 'name' => 'Period 5', 'request' => 'b7f3c1d2e4a5968778695a4b3c2d1e0f' ) );
	check( 200 === status( $again ) && true === $again->data['again'] && $again->data['codes'] === $first->data['codes'], "the same request id gets the same set back ($i)" );
}
check( $again->data['csv'] === $first->data['csv'] && $again->data['file'] === $first->data['file'], 'with the same CSV and file name' );
check( $before + 3 === code_count() && $st['class'] + 3 === zsa_act_stats()['class'] && $st['lists'] + 1 === zsa_act_stats()['lists'], 'and nothing more is made or counted' );
check( 201 === status( class_set( array( 'count' => 3, 'request' => 'a0000000000000000000000000000001' ) ) ), 'a new request id makes a new set, and the hourly limit was not used up by the retries' );
check( $before + 6 === code_count(), 'a second set of 3' );
$key = 'zsa_act_cls_' . substr( hash_hmac( 'sha256', 'c0000000000000000000000000000002', wp_salt( 'nonce' ) ), 0, 32 );
// Another request with this id is running (it holds the id's lock): this one is 409 and makes nothing.
$GLOBALS['zsa_locks'][ $key ] = true;
$r = class_set( array( 'count' => 3, 'request' => 'c0000000000000000000000000000002' ) );
check( 409 === status( $r ) && 'zsa_act_making' === $r->code && $before + 6 === code_count(), 'a set still being made under the same id is 409 and makes nothing' );
unset( $GLOBALS['zsa_locks'][ $key ] );
check( 201 === status( class_set( array( 'count' => 3, 'request' => 'c0000000000000000000000000000002' ) ) ) && array() === $GLOBALS['zsa_locks'], 'once it is done the id works, and every lock is released' );
// Only the codes are kept under an id, never the class name; a retry's files use the name the retry sends.
$kept = get_transient( 'zsa_act_cls_' . substr( hash_hmac( 'sha256', 'b7f3c1d2e4a5968778695a4b3c2d1e0f', wp_salt( 'nonce' ) ), 0, 32 ) );
check( array( 'codes' ) === array_keys( $kept ) && false === strpos( json_encode( $GLOBALS['zsa_transients'] ), 'Period 5' ), 'no class name is stored with the codes' );
$renamed = class_set( array( 'count' => 3, 'name' => 'Room 12', 'request' => 'b7f3c1d2e4a5968778695a4b3c2d1e0f' ) );
check( 200 === status( $renamed ) && $renamed->data['codes'] === $first->data['codes'] && 1 === preg_match( '/^act-class-codes-room-12-/', $renamed->data['file'] ), 'a retry names its files with the name it sends' );
zsa_act_delete_code( $first->data['codes'][1]['code'] );
check( 201 === status( class_set( array( 'count' => 3, 'request' => 'b7f3c1d2e4a5968778695a4b3c2d1e0f' ) ) ), 'once a code of the set is gone, the id makes a new set' );
check( 201 === status( class_set( array( 'count' => 1, 'request' => 'short' ) ) ), 'a malformed request id is ignored' );
reset_limits();

// Limits, so no one can make codes without end: class sets per hour from one network address, then the site-wide
// limit for 24 hours (for class sets and students' own codes alike). Refused requests make nothing.
reset_limits();
for ( $i = 0; $i < 5; $i++ ) {
	check( 201 === status( class_set( array( 'count' => 1 ) ) ), "class set $i this hour" );
}
$before = code_count();
$r = class_set( array( 'count' => 1 ) );
check( 429 === status( $r ) && 'zsa_act_busy' === $r->code, 'the sixth class set from one network in an hour is 429' );
check( 201 === status( zsa_act_rest_new_code( new Fake_Request( array() ) ) ), "students' own codes have their own limit" );
reset_limits();
$made = zsa_act_made_recently();
check( $made === code_count(), 'every stored code was made in the last 24 hours' );
update_option( 'zsa_act_settings', array( 'daily_codes' => $made + 10 ) );
$r = class_set( array( 'count' => 11 ) );
check( 429 === status( $r ) && 'zsa_act_daily' === $r->code, 'a class set past the 24-hour limit is 429' );
check( $made === code_count(), 'and makes no codes' );
check( 201 === status( class_set( array( 'count' => 10 ) ) ), 'a class set that just fits is made' );
$r = zsa_act_rest_new_code( new Fake_Request( array() ) );
check( 429 === status( $r ) && 'zsa_act_daily' === $r->code, "then even a student's own code waits" );
check( 200 === status( open_code( $list[0]['code'], $list[0]['pin'] ) ), 'existing codes still open' );
$old = gmdate( 'Y-m-d H:i:s', time() - DAY_IN_SECONDS - 60 );
$GLOBALS['wpdb']->query( "UPDATE wp_zsa_act_codes SET created_at = '$old'" );
check( 0 === zsa_act_made_recently() && 201 === status( zsa_act_rest_new_code( new Fake_Request( array() ) ) ), 'codes older than 24 hours no longer count' );
update_option( 'zsa_act_settings', array( 'class_enabled' => 0 ) );
reset_limits();
check( 503 === status( class_set( array( 'count' => 1 ) ) ), 'class sets can be turned off' );
check( 201 === status( zsa_act_rest_new_code( new Fake_Request( array() ) ) ), "students' own codes still work then" );
update_option( 'zsa_act_settings', array( 'enabled' => 0 ) );
check( 503 === status( class_set( array( 'count' => 1 ) ) ), 'no class sets when codes are off' );
update_option( 'zsa_act_settings', array( 'class_max' => 30 ) );
check( 'Choose from 1 to 30 students.' === class_set( array( 'count' => 31 ) )->message, 'the maximum can be changed' );
update_option( 'zsa_act_settings', array() );
reset_limits();

// The CSV file: a header, then the code in the first column and the PIN in the second.
$csv = zsa_act_class_csv( $list );
$lines = explode( "\r\n", $csv );
check( 'Code,PIN' === $lines[0] && 27 === count( $lines ) && '' === $lines[26], 'CSV has a header and 25 rows' );
foreach ( $list as $i => $r ) {
	check( $r['code'] . ',' . $r['pin'] === $lines[ $i + 1 ], 'CSV row ' . ( $i + 1 ) );
}

// The PDF: well formed (every cross-reference offset points at its object), the ZornScience logo and name, every
// code and PIN, the name columns, and the ACT notice and a page number on every page.
function pdf_ok( $pdf, $rows, $class ) {
	check( 0 === strpos( $pdf, '%PDF-1.4' ) && "%%EOF\n" === substr( $pdf, -6 ), 'PDF header and end' );
	preg_match( '/startxref\n(\d+)\n/', $pdf, $sx );
	check( 0 === strpos( substr( $pdf, (int) $sx[1] ), "xref\n0 " ), 'startxref points at the table' );
	preg_match_all( '/^(\d{10}) 00000 n $/m', $pdf, $offs );
	foreach ( $offs[1] as $i => $off ) {
		check( 0 === strpos( substr( $pdf, (int) $off ), ( $i + 1 ) . ' 0 obj' ), 'xref offset for object ' . ( $i + 1 ) );
	}
	preg_match( '/\/Size (\d+)/', $pdf, $size );
	check( count( $offs[1] ) + 1 === (int) $size[1], 'trailer size' );
	preg_match_all( '/<< \/Length (\d+) >>\nstream\n/', $pdf, $streams, PREG_OFFSET_CAPTURE );
	foreach ( $streams[1] as $i => $len ) {
		$start = $streams[0][ $i ][1] + strlen( $streams[0][ $i ][0] );
		check( "\nendstream" === substr( $pdf, $start + (int) $len[0], 10 ), 'stream length ' . $i );
	}
	$logo = file_get_contents( dirname( __DIR__, 2 ) . '/wordpress/zornscience-act-history/zornscience-logo.jpg' );
	check( false !== strpos( $pdf, "/Filter /DCTDecode /Length " . strlen( $logo ) . " >>\nstream\n" . $logo . "\nendstream" ), 'the logo is embedded' );
	preg_match( '/\/Type \/Pages \/Kids \[[^\]]*\] \/Count (\d+)/', $pdf, $count );
	$pages = (int) $count[1];
	check( $pages === substr_count( $pdf, '/Im1 Do' ), 'logo on every page' );
	check( $pages === substr_count( $pdf, '(ZornScience) Tj' ), 'ZornScience on every page' );
	check( $pages === substr_count( $pdf, '(Practice tool by ZornScience. ACT is a registered trademark of ACT Education Corp. This tool is not' ), 'ACT notice on every page' );
	check( $pages === substr_count( $pdf, '(Last name) Tj' ) && $pages === substr_count( $pdf, '(First name) Tj' ), 'name columns on every page' );
	for ( $p = 1; $p <= $pages; $p++ ) {
		check( false !== strpos( $pdf, "(Page $p of $pages) Tj" ), "page $p of $pages" );
	}
	foreach ( $rows as $i => $r ) {
		check( 1 === substr_count( $pdf, '(' . $r['code'] . ') Tj' ) && false !== strpos( $pdf, '(' . $r['pin'] . ') Tj' ) && false !== strpos( $pdf, '(' . ( $i + 1 ) . ') Tj' ), 'row ' . ( $i + 1 ) . ' in the PDF' );
	}
	if ( '' !== $class ) {
		check( false !== strpos( $pdf, '(' . zsa_act_pdf_text( $class ) . ') Tj' ), 'class name in the PDF' );
	}
	return $pages;
}
$pdf = zsa_act_class_pdf( $list, 'Period 3 (Room 204) \\ Chem', 'October 24, 2026', 365 );
check( 2 === pdf_ok( $pdf, $list, 'Period 3 (Room 204) \\ Chem' ), '25 students fit on 2 pages' );
check( false !== strpos( $pdf, '(Period 3 \\(Room 204\\) \\\\ Chem) Tj' ), 'parentheses and backslashes are escaped' );
check( false !== strpos( $pdf, '(October 24, 2026) Tj' ), 'the date' );
check( false !== strpos( $pdf, 'not used for a year is' ), 'says codes last a year' );
check( 1 === pdf_ok( zsa_act_class_pdf( array_slice( $list, 0, 1 ), '', 'October 24, 2026', 200 ), array_slice( $list, 0, 1 ), '' ), 'one student, one page' );
check( false !== strpos( zsa_act_class_pdf( array_slice( $list, 0, 1 ), '', 'x', 200 ), '200 days' ), 'another retention length is spelled out' );
$hundred = array();
for ( $i = 0; $i < ZSA_ACT_CLASS_MAX; $i++ ) {
	$hundred[] = array( 'code' => zsa_act_random_code(), 'pin' => zsa_act_random_pin() );
}
$hundred = array_values( array_intersect_key( $hundred, array_unique( array_column( $hundred, 'code' ) ) ) );
check( pdf_ok( zsa_act_class_pdf( $hundred, 'Señora Pérez’s class', 'x', 365 ), $hundred, 'Señora Pérez’s class' ) >= 4, 'a long list fills several pages' );
check( false !== strpos( zsa_act_pdf_text( 'Señora Pérez’s class' ), "Se\xF1ora P\xE9rez\x92s" ), 'accented letters and curly quotes use the fonts\' encoding' );
foreach ( zsa_act_pdf_wrap( str_repeat( 'Practice codes and PINs ', 40 ), 10, 504 ) as $l ) {
	check( zsa_act_pdf_width( $l, 10 ) <= 504, 'wrapped line fits' );
}

// The admin page (administrators only): counts of codes issued, looking up a code's PIN, a new PIN, deleting
// everything, and the settings, each kept within its range.
function admin_page( $post ) {
	$_POST = $post;
	ob_start();
	try { zsa_act_admin_page(); } finally { $html = ob_get_clean(); $_POST = array(); }
	return $html;
}
$GLOBALS['zsa_user'] = array( 'id' => 2, 'caps' => array( 'read' ) );
$denied = false;
try { admin_page( array() ); } catch ( Exception $e ) { $denied = 0 === strpos( $e->getMessage(), 'wp_die' ); }
check( $denied, 'only administrators can open the admin page' );
$GLOBALS['zsa_user'] = array( 'id' => 1, 'caps' => array( 'manage_options' ) );
$st = zsa_act_stats();
$html = admin_page( array() );
check( false !== strpos( $html, number_format( $st['student'] + $st['class'] ) . ' codes issued</strong>' ), 'the page shows the codes issued' );
check( false !== strpos( $html, number_format( $st['class'] ) . ' in ' . number_format( $st['lists'] ) . ' class sets' ), 'and how many came in class sets' );
check( false !== strpos( $html, 'new codes in the last 24 hours, of the limit of 2,000.' ), 'and the 24-hour limit' );
check( false !== strpos( $html, 'href="https://activities.zornscience.org/act/#teachers"' ), 'links to the class sets page' );
$kid = $list[3];
$html = admin_page( array( 'zsa_act_action' => 'lookup', 'code' => strtolower( $kid['code'] ) ) );
check( 'zsa_act_admin' === $GLOBALS['zsa_nonce_checked'], 'admin forms are checked with their nonce' );
check( false !== strpos( $html, '<strong style="font-size:1.4em;letter-spacing:.1em">' . $kid['pin'] . '</strong>' ), 'looking up a code shows its PIN' );
check( false !== strpos( $html, ', in a class set' ), 'and where it came from' );
check( false !== strpos( admin_page( array( 'zsa_act_action' => 'lookup', 'code' => 'ZZZZZZ' === $kid['code'] ? 'YYYYYY' : 'ZZZZZZ' ) ), 'No code like that was found.' ), 'an unknown code' );
$html = admin_page( array( 'zsa_act_action' => 'pin', 'code' => $kid['code'] ) );
check( 1 === preg_match( '/has a new PIN: (\d{4})\./', $html, $np ) && false !== strpos( $html, '>' . $np[1] . '</strong>' ), 'a new PIN is shown, and the lookup shows it too' );
check( 403 === status( open_code( $kid['code'], $kid['pin'] === $np[1] ? $wrong : $kid['pin'] ) ) && 200 === status( open_code( $kid['code'], $np[1] ) ), 'the old PIN stops working; the new one opens the code' );
reset_limits();
$GLOBALS['wpdb']->query( "INSERT INTO wp_zsa_act_codes (code, created_at, last_used, attempts, pin_hash) VALUES ('QQQQQQ', '2026-10-01 00:00:00', '" . zsa_act_now() . "', 0, '" . zsa_act_hash_pin( '1234' ) . "')" );
check( false !== strpos( admin_page( array( 'zsa_act_action' => 'lookup', 'code' => 'QQQQQQ' ) ), 'This PIN cannot be shown' ), 'a PIN from before 1.3.0 cannot be shown' );
admin_page( array( 'zsa_act_action' => 'settings', 'enabled' => '1', 'origins' => 'https://activities.zornscience.org', 'retention_days' => '5', 'class_max' => '500', 'class_per_hour' => '8', 'daily_codes' => '3000', 'limit_new' => '999999' ) );
$saved = get_option( 'zsa_act_settings' );
check( 30 === $saved['retention_days'] && 100 === $saved['class_max'] && 8 === $saved['class_per_hour'] && 3000 === $saved['daily_codes'] && 0 === $saved['class_enabled'], 'settings are saved within their ranges (an unchecked box is off)' );
check( ! isset( $saved['limit_new'] ) && 100 === zsa_act_settings()['limit_new'], 'the request limits cannot be changed from the form' );
update_option( 'zsa_act_settings', array() );
$codes_now = code_count();
$st = zsa_act_stats();
$html = admin_page( array( 'zsa_act_action' => 'purge_all', 'confirm' => 'delete' ) );
check( false !== strpos( $html, 'Nothing was deleted.' ) && $codes_now === code_count(), 'deleting everything needs DELETE typed exactly' );
$keep = array( $list[5], $list[6] );
save_to( $keep[0]['code'], $keep[0]['pin'], $good );
$html = admin_page( array( 'zsa_act_action' => 'purge_all', 'confirm' => ' DELETE ' ) );
check( false !== strpos( $html, "All $codes_now codes were deleted" ), 'delete everything says how many' );
check( 0 === code_count() && 0 === (int) $GLOBALS['wpdb']->get_var( 'SELECT COUNT(*) FROM wp_zsa_act_attempts' ), 'every code, PIN and score is gone' );
check( 403 === status( open_code( $keep[0]['code'], $keep[0]['pin'] ) ), 'deleted codes no longer open' );
check( $st === zsa_act_stats(), 'the count of codes issued keeps its total' );
reset_limits();

// A code from before PINs (empty hash) cannot be opened until a teacher makes it a new PIN.
$GLOBALS['wpdb']->query( "INSERT INTO wp_zsa_act_codes (code, created_at, last_used, attempts, pin_hash) VALUES ('ABCDEF', '2026-10-01 00:00:00', '" . zsa_act_now() . "', 0, '')" );
check( 403 === status( open_code( 'ABCDEF', '0000' ) ), 'a code without a PIN does not open' );
$code = zsa_act_rest_new_code( new Fake_Request( array() ) )->data['code'];

// Delete on request
check( true === zsa_act_delete_code( $code ) && null === zsa_act_find_code( $code ) && 0 === count( zsa_act_attempts( $code ) ), 'delete removes the code and its scores' );
check( false === zsa_act_delete_code( $code ) && array() === $GLOBALS['zsa_locks'], 'deleting a code that is gone deletes nothing, and the lock is released' );

// A delete and a save of the same code cannot interleave (Codex review 2, 2E-01): a delete takes the code's save lock,
// and a save re-reads the code under it, so no score is ever left behind with no code.
reset_limits();
function orphan_rows() { return (int) $GLOBALS['wpdb']->get_var( 'SELECT COUNT(*) FROM wp_zsa_act_attempts WHERE code NOT IN (SELECT code FROM wp_zsa_act_codes)' ); }
check( 0 === orphan_rows() && array( 'scores' => 0, 'codes' => 0 ) === zsa_act_orphans(), 'no scores without a code to begin with' );
// 1. The save is paused after its checks, just before its insert, and the delete arrives then: the delete waits for
//    the lock (here: is told the code is busy) and deletes nothing; the save finishes; the delete, tried again,
//    removes the code with the new score.
$race = zsa_act_rest_new_code( new Fake_Request( array() ) )->data;
$during = null;
$GLOBALS['zsa_before_insert'] = function () use ( $race, &$during ) { $during = zsa_act_delete_code( $race['code'] ); };
$r = save_to( $race['code'], $race['pin'], $good );
check( 'busy' === $during, 'a delete during a paused save waits for it (busy) and deletes nothing' );
check( 201 === status( $r ) && 1 === count( zsa_act_attempts( $race['code'] ) ) && 1 === (int) zsa_act_find_code( $race['code'] )['attempts'], 'the paused save then finishes, with its code' );
check( true === zsa_act_delete_code( $race['code'] ) && null === zsa_act_find_code( $race['code'] ) && 0 === orphan_rows(), 'the delete tried again removes the code and the new score: nothing is left behind' );
check( array() === $GLOBALS['zsa_locks'], 'every lock is released' );
// 2. The delete lands after the save checked the PIN but before it took the lock: the save re-reads the code under the
//    lock, finds it gone, and records nothing (the answer an unknown code gets).
reset_limits();
$race = zsa_act_rest_new_code( new Fake_Request( array() ) )->data;
$GLOBALS['zsa_on_lock'] = function ( $name ) use ( $race ) { if ( zsa_act_code_lock( $race['code'] ) === $name ) { zsa_act_delete_code( $race['code'] ); } };
$r = save_to( $race['code'], $race['pin'], $good );
check( 403 === status( $r ) && 'zsa_act_mismatch' === $r->code, 'a save whose code was deleted after its PIN check is refused' );
check( null === zsa_act_find_code( $race['code'] ) && 0 === orphan_rows() && array() === $GLOBALS['zsa_locks'], 'and leaves no score behind' );
// 3. The daily purge uses the same rule. A code that turns active while the purge waits for it is kept.
reset_limits();
$race = zsa_act_rest_new_code( new Fake_Request( array() ) )->data;
$GLOBALS['wpdb']->query( "UPDATE wp_zsa_act_codes SET last_used = '$year' WHERE code = '{$race['code']}'" );
check( in_array( $race['code'], zsa_act_inactive_codes(), true ), 'the test code is inactive' );
$purged = null;
$GLOBALS['zsa_before_insert'] = function () use ( &$purged ) { $purged = zsa_act_cleanup(); };
check( 201 === status( save_to( $race['code'], $race['pin'], $good ) ) && 0 === $purged, 'a purge during a paused save skips that code' );
check( null !== zsa_act_find_code( $race['code'] ) && 1 === count( zsa_act_attempts( $race['code'] ) ) && 0 === zsa_act_cleanup(), 'the save made the code active, so the next purge keeps it with its score' );
$GLOBALS['wpdb']->query( "UPDATE wp_zsa_act_codes SET last_used = '$year' WHERE code = '{$race['code']}'" );
$GLOBALS['zsa_on_lock'] = function () use ( $race ) { $GLOBALS['wpdb']->query( "UPDATE wp_zsa_act_codes SET last_used = '" . zsa_act_now() . "' WHERE code = '{$race['code']}'" ); };
check( 0 === zsa_act_cleanup() && null !== zsa_act_find_code( $race['code'] ), 'a code used again between the purge list and its lock is kept (checked again under the lock)' );
$GLOBALS['wpdb']->query( "UPDATE wp_zsa_act_codes SET last_used = '$year' WHERE code = '{$race['code']}'" );
check( 1 === zsa_act_cleanup() && null === zsa_act_find_code( $race['code'] ) && 0 === orphan_rows(), 'an inactive code is purged with its scores' );
// 4. Delete all codes and scores: each code under its lock; one that a save holds past the wait is kept and named.
reset_limits();
$a = zsa_act_rest_new_code( new Fake_Request( array() ) )->data;
$b = zsa_act_rest_new_code( new Fake_Request( array() ) )->data;
save_to( $a['code'], $a['pin'], $good );
save_to( $b['code'], $b['pin'], $good );
$GLOBALS['zsa_locks'][ zsa_act_code_lock( $b['code'] ) ] = true;
$html = admin_page( array( 'zsa_act_action' => 'purge_all', 'confirm' => 'DELETE' ) );
check( false !== strpos( $html, 'codes were saving a score just then and were kept' ) && null === zsa_act_find_code( $a['code'] ) && null !== zsa_act_find_code( $b['code'] ) && 1 === count( zsa_act_attempts( $b['code'] ) ), 'delete all keeps a code a save is holding, and says so' );
unset( $GLOBALS['zsa_locks'][ zsa_act_code_lock( $b['code'] ) ] );
$html = admin_page( array( 'zsa_act_action' => 'purge_all', 'confirm' => 'DELETE' ) );
check( false !== strpos( $html, 'All 1 codes were deleted' ) && 0 === code_count() && 0 === orphan_rows(), 'then deletes it' );
// 5. Scores left with no code by older versions: the admin page counts them and can delete them; delete all does too.
$GLOBALS['wpdb']->query( "INSERT INTO wp_zsa_act_attempts (code, created_at, section, mode, questions, correct, score) VALUES ('GHJKLM', '2026-11-01 00:00:00', 'math', 'full', 45, 30, 24), ('GHJKLM', '2026-11-02 00:00:00', 'math', 'full', 45, 31, 25), ('NPQRST', '2026-11-03 00:00:00', 'english', 'full', 50, 40, 26)" );
check( array( 'scores' => 3, 'codes' => 2 ) === zsa_act_orphans(), 'scores with no code are counted, with their codes' );
$html = admin_page( array() );
check( false !== strpos( $html, 'Scores with no code' ) && false !== strpos( $html, '3 saved scores (under 2 codes) have no code' ), 'the admin page shows them' );
$html = admin_page( array( 'zsa_act_action' => 'orphans' ) );
check( false !== strpos( $html, '3 saved scores with no code were deleted.' ) && 0 === orphan_rows() && false === strpos( $html, 'Scores with no code' ), 'and deletes them on request, then hides the section' );
reset_limits();
$keep = zsa_act_rest_new_code( new Fake_Request( array() ) )->data;
save_to( $keep['code'], $keep['pin'], $good );
check( 0 === zsa_act_delete_orphans() && 1 === count( zsa_act_attempts( $keep['code'] ) ), 'scores that have their code are never touched' );
zsa_act_delete_code( $keep['code'] );
reset_limits();

// Nothing personal is stored: the plugin's own CREATE TABLE statements have only these columns, and the test
// tables above match them.
$src = file_get_contents( dirname( __DIR__, 2 ) . '/wordpress/zornscience-act-history/zornscience-act-history.php' );
preg_match_all( '/CREATE TABLE \{\$t\[\'(\w+)\'\]\} \((.*?)\) \$charset/s', $src, $m, PREG_SET_ORDER );
check( 2 === count( $m ), 'two tables are created' );
$want = array(
	'codes'    => array( 'code', 'created_at', 'last_used', 'attempts', 'pin_hash', 'pin_box', 'kind', 'progress', 'progress_at', 'progress_session', 'progress_seq', 'progress_rev', 'progress_revd' ),
	'attempts' => array( 'id', 'code', 'created_at', 'section', 'mode', 'questions', 'correct', 'score', 'score_low', 'score_high', 'seconds', 'client_id' ),
);
foreach ( $m as $table ) {
	preg_match_all( '/^\s*([a-z_]+) (?:char|datetime|smallint|bigint|varchar|tinyint|mediumint|mediumtext)/m', $table[2], $c );
	check( $want[ $table[1] ] === $c[1], $table[1] . ' table columns: ' . implode( ', ', $c[1] ) );
	$test = array_column( $GLOBALS['wpdb']->get_results( 'PRAGMA table_info(wp_zsa_act_' . $table[1] . ')', ARRAY_A ), 'name' );
	check( $want[ $table[1] ] === $test, $table[1] . ' test table matches' );
}

echo "OK $checks\n";
