<?php
// A race test for the ACT Practice History plugin against a real MySQL or MariaDB server (Codex review 2, 2E-01).
// The SQLite tests (act-history-test.php) stand in for MySQL's named locks; this one uses the real GET_LOCK, with two
// database connections in two PHP processes, the way two web requests run on the site.
//
// A save runs in a child process and pauses for a few seconds just before its insert (after the code, PIN, duplicate
// and limit checks). While it is paused, this process deletes the code (or runs the daily purge, or Delete all codes
// and scores). Afterwards no saved score may be left with no code.
//
// It needs a scratch database it may empty: ZSA_RACE_DB="host:user:password:database". It drops and recreates the
// plugin's two tables there. Run: ZSA_RACE_DB=127.0.0.1:zsa:zsa:zsa_race php tests/php/act-history-mysql-race.php
// Optional: --plugin=PATH loads another copy of the plugin (for example the version before the fix, to see the race).
// Prints "OK n" on success; any failed check exits with status 1. tests/unit/act-history.test.js runs it when
// ZSA_RACE_DB is set and skips it otherwise.

// ABSPATH: a scratch folder whose wp-admin/includes/upgrade.php is empty (dbDelta is defined below, and runs the SQL).
define( 'ABSPATH', sys_get_temp_dir() . '/zsa-act-race-' . getmypid() . '/' );
@mkdir( ABSPATH . 'wp-admin/includes', 0700, true );
file_put_contents( ABSPATH . 'wp-admin/includes/upgrade.php', "<?php\n" );
register_shutdown_function( function () { @unlink( ABSPATH . 'wp-admin/includes/upgrade.php' ); @rmdir( ABSPATH . 'wp-admin/includes' ); @rmdir( ABSPATH . 'wp-admin' ); @rmdir( ABSPATH ); } );
define( 'HOUR_IN_SECONDS', 3600 );
define( 'MINUTE_IN_SECONDS', 60 );
define( 'DAY_IN_SECONDS', 86400 );
define( 'ARRAY_A', 'ARRAY_A' );

$args   = array_slice( $argv, 1 );
$plugin = dirname( __DIR__, 2 ) . '/wordpress/zornscience-act-history/zornscience-act-history.php';
foreach ( $args as $i => $a ) {
	if ( 0 === strpos( $a, '--plugin=' ) ) {
		$plugin = substr( $a, 9 );
		unset( $args[ $i ] );
	}
}
$args = array_values( $args );
$db   = getenv( 'ZSA_RACE_DB' );
if ( ! $db || 4 !== count( explode( ':', $db, 4 ) ) ) {
	fwrite( STDERR, "Set ZSA_RACE_DB=host:user:password:database (a scratch database).\n" );
	exit( 2 );
}

// ---------- WordPress stand-ins (only what saving and deleting use) ----------
$GLOBALS['zsa_options']    = array();
$GLOBALS['zsa_transients'] = array();
function add_action() {}
function add_filter() {}
function register_activation_hook() {}
function register_deactivation_hook() {}
function register_rest_route() {}
function wp_next_scheduled() { return true; }
function wp_schedule_event() {}
function get_option( $k, $d = false ) { return array_key_exists( $k, $GLOBALS['zsa_options'] ) ? $GLOBALS['zsa_options'][ $k ] : $d; }
function update_option( $k, $v, $autoload = null ) { $GLOBALS['zsa_options'][ $k ] = $v; return true; }
function get_transient( $k ) { return isset( $GLOBALS['zsa_transients'][ $k ] ) ? $GLOBALS['zsa_transients'][ $k ] : false; }
function set_transient( $k, $v ) { $GLOBALS['zsa_transients'][ $k ] = $v; return true; }
function delete_transient( $k ) { unset( $GLOBALS['zsa_transients'][ $k ] ); }
function wp_salt() { return 'race-test-salt'; }
function wp_unslash( $v ) { return $v; }
function wp_json_encode( $v ) { return json_encode( $v ); }
function sanitize_text_field( $v ) { return trim( (string) $v ); }
function is_wp_error( $v ) { return $v instanceof WP_Error; }
function dbDelta( $sql ) { $GLOBALS['wpdb']->query( $sql ); return array(); }
class WP_Error {
	public $code; public $message; public $data;
	function __construct( $code, $message, $data ) { $this->code = $code; $this->message = $message; $this->data = $data; }
}
class WP_REST_Response {
	public $data; public $status; public $headers = array();
	function __construct( $data, $status ) { $this->data = $data; $this->status = $status; }
	function header( $k, $v ) { $this->headers[ $k ] = $v; }
}
class Race_Request implements ArrayAccess {
	private $params; private $json;
	function __construct( $params, $json ) { $this->params = $params; $this->json = $json; }
	function get_json_params() { return $this->json; }
	function offsetExists( $k ): bool { return isset( $this->params[ $k ] ); }
	function offsetGet( $k ): mixed { return $this->params[ $k ]; }
	function offsetSet( $k, $v ): void { $this->params[ $k ] = $v; }
	function offsetUnset( $k ): void { unset( $this->params[ $k ] ); }
}

// $wpdb on a real MySQL connection, with what the plugin calls. $pause_insert: seconds a save waits just before
// inserting a score (the save in the child process), after printing PAUSED so the parent knows to act.
class Race_Wpdb {
	public $prefix = 'wp_'; public $insert_id = 0; public $db; public $pause_insert = 0;
	function __construct( $spec ) {
		list( $host, $user, $pass, $name ) = explode( ':', $spec, 4 );
		mysqli_report( MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT );
		$this->db = new mysqli( $host, $user, $pass, $name );
		$this->db->set_charset( 'utf8mb4' );
	}
	function get_charset_collate() { return 'DEFAULT CHARSET=utf8mb4'; }
	function prepare( $sql, ...$args ) {
		if ( 1 === count( $args ) && is_array( $args[0] ) ) { $args = $args[0]; }
		$i = 0;
		return preg_replace_callback( '/%[sd]/', function ( $m ) use ( &$i, $args ) {
			$v = $args[ $i++ ];
			return '%d' === $m[0] ? (string) (int) $v : "'" . $this->db->real_escape_string( (string) $v ) . "'";
		}, $sql );
	}
	function get_row( $sql, $out = null ) { $r = $this->db->query( $sql )->fetch_assoc(); return $r ? $r : null; }
	function get_results( $sql, $out = null ) { return $this->db->query( $sql )->fetch_all( MYSQLI_ASSOC ); }
	function get_col( $sql ) { return array_column( $this->db->query( $sql )->fetch_all( MYSQLI_NUM ), 0 ); }
	function get_var( $sql ) { $r = $this->db->query( $sql )->fetch_row(); return $r ? $r[0] : null; }
	function query( $sql ) {
		try {
			$r = $this->db->query( $sql );
		} catch ( mysqli_sql_exception $e ) {
			return false;
		}
		return $r instanceof mysqli_result ? $r->num_rows : $this->db->affected_rows;
	}
	function insert( $table, $data, $formats = null ) {
		if ( $this->pause_insert && 'wp_zsa_act_attempts' === $table ) {
			echo "PAUSED\n";
			flush();
			sleep( $this->pause_insert );
		}
		$vals = array_map( function ( $v ) { return null === $v ? 'NULL' : "'" . $this->db->real_escape_string( (string) $v ) . "'"; }, array_values( $data ) );
		if ( false === $this->query( "INSERT INTO $table (" . implode( ',', array_keys( $data ) ) . ') VALUES (' . implode( ',', $vals ) . ')' ) ) {
			return false;
		}
		$this->insert_id = (int) $this->db->insert_id;
		return 1;
	}
	private function where( $where ) {
		return implode( ' AND ', array_map( function ( $c, $v ) { return "$c = '" . $this->db->real_escape_string( (string) $v ) . "'"; }, array_keys( $where ), $where ) );
	}
	function update( $table, $data, $where ) {
		$set = implode( ',', array_map( function ( $c, $v ) { return "$c = '" . $this->db->real_escape_string( (string) $v ) . "'"; }, array_keys( $data ), $data ) );
		return $this->query( "UPDATE $table SET $set WHERE " . $this->where( $where ) );
	}
	function delete( $table, $where ) { return $this->query( "DELETE FROM $table WHERE " . $this->where( $where ) ); }
}

$GLOBALS['wpdb'] = new Race_Wpdb( $db );
require $plugin;
if ( ! function_exists( 'zsa_act_code_lock' ) ) {
	function zsa_act_code_lock( $code ) { return 'zsa_act_sv_' . substr( hash( 'sha256', $code ), 0, 32 ); }
}
$good = array( 'section' => 'math', 'mode' => 'full', 'questions' => 45, 'correct' => 30, 'score' => 24, 'low' => null, 'high' => null, 'seconds' => 3000 );

// ---------- The child: one save, paused before its insert ----------
if ( isset( $args[0] ) && 'child-save' === $args[0] ) {
	$GLOBALS['wpdb']->pause_insert = (int) $args[3];
	$r = zsa_act_rest_save( new Race_Request( array( 'code' => $args[1] ), array_merge( $good, array( 'pin' => $args[2] ) ) ) );
	echo 'STATUS ' . ( $r instanceof WP_Error ? $r->data['status'] : $r->status ) . "\n";
	exit( 0 );
}

// ---------- The parent: sets up, starts the child, and deletes while it is paused ----------
$checks = 0;
function check( $cond, $what ) {
	global $checks;
	$checks++;
	if ( ! $cond ) { fwrite( STDERR, "FAILED: $what\n" ); exit( 1 ); }
	echo "ok: $what\n";
}
function q( $sql ) { return $GLOBALS['wpdb']->get_var( $sql ); }
function orphans() { return (int) q( 'SELECT COUNT(*) FROM wp_zsa_act_attempts a LEFT JOIN wp_zsa_act_codes c ON c.code = a.code WHERE c.code IS NULL' ); }
function new_code() {
	$pin = zsa_act_random_pin();
	return array( 'code' => zsa_act_create_code( $pin, 0 ), 'pin' => $pin );
}
// Starts the paused save in its own process and connection; returns once it is paused, holding whatever it holds.
function start_paused_save( $c, $seconds ) {
	global $plugin;
	$cmd  = array( PHP_BINARY, __FILE__, '--plugin=' . $plugin, 'child-save', $c['code'], $c['pin'], (string) $seconds );
	$proc = proc_open( $cmd, array( 1 => array( 'pipe', 'w' ), 2 => array( 'pipe', 'w' ) ), $pipes );
	$line = fgets( $pipes[1] );
	if ( "PAUSED\n" !== $line ) {
		fwrite( STDERR, 'The save did not reach its insert: ' . $line . stream_get_contents( $pipes[2] ) . "\n" );
		exit( 1 );
	}
	return array( $proc, $pipes );
}
function finish_save( $child ) {
	list( $proc, $pipes ) = $child;
	$out = stream_get_contents( $pipes[1] );
	$err = stream_get_contents( $pipes[2] );
	proc_close( $proc );
	if ( ! preg_match( '/STATUS (\d+)/', $out, $m ) ) {
		fwrite( STDERR, "The save did not finish: $out $err\n" );
		exit( 1 );
	}
	return (int) $m[1];
}

$GLOBALS['wpdb']->query( 'DROP TABLE IF EXISTS wp_zsa_act_attempts, wp_zsa_act_codes' );
zsa_act_activate();
check( 0 === (int) q( 'SELECT COUNT(*) FROM wp_zsa_act_codes' ), 'fresh tables from the plugin\'s own CREATE TABLE' );
check( '1' === (string) q( "SELECT GET_LOCK('zsa_race_probe', 0)" ) && '1' === (string) q( "SELECT RELEASE_LOCK('zsa_race_probe')" ), 'the server has named locks (GET_LOCK)' );

// 1. Delete one code while a save to it is paused just before its insert.
$c     = new_code();
$child = start_paused_save( $c, 3 );
$t0    = microtime( true );
$del   = zsa_act_delete_code( $c['code'] );
$waited = microtime( true ) - $t0;
$st    = finish_save( $child );
echo sprintf( "  delete returned %s after %.1f s; save answered %d; code %s; scores under it %d; scores with no code %d\n", var_export( $del, true ), $waited, $st, q( "SELECT COUNT(*) FROM wp_zsa_act_codes WHERE code = '{$c['code']}'" ) ? 'kept' : 'gone', (int) q( "SELECT COUNT(*) FROM wp_zsa_act_attempts WHERE code = '{$c['code']}'" ), orphans() );
check( 0 === orphans(), 'a delete during a paused save leaves no score without a code' );
check( 201 === $st && $waited > 1.5 && true === $del && null === q( "SELECT code FROM wp_zsa_act_codes WHERE code = '{$c['code']}'" ), 'the delete waited for the save, then removed the code with the new score' );

// 2. The daily purge while a save to an inactive code is paused: the save makes the code active, so it is kept.
$c = new_code();
$GLOBALS['wpdb']->query( "UPDATE wp_zsa_act_codes SET last_used = '2020-01-01 00:00:00' WHERE code = '{$c['code']}'" );
$child  = start_paused_save( $c, 3 );
$purged = zsa_act_cleanup();
$st     = finish_save( $child );
echo sprintf( "  purge deleted %d; save answered %d; scores under the code %d; scores with no code %d\n", $purged, $st, (int) q( "SELECT COUNT(*) FROM wp_zsa_act_attempts WHERE code = '{$c['code']}'" ), orphans() );
check( 0 === orphans(), 'a purge during a paused save leaves no score without a code' );
check( 201 === $st && 0 === $purged && 1 === (int) q( "SELECT COUNT(*) FROM wp_zsa_act_attempts WHERE code = '{$c['code']}'" ), 'the code the save made active again is kept, with its score' );

// 3. Delete all codes and scores while a save is paused.
$c     = new_code();
$child = start_paused_save( $c, 3 );
$all   = zsa_act_delete_all();
$st    = finish_save( $child );
echo sprintf( "  delete all returned %s; save answered %d; codes left %d; scores left %d; scores with no code %d\n", json_encode( $all ), $st, (int) q( 'SELECT COUNT(*) FROM wp_zsa_act_codes' ), (int) q( 'SELECT COUNT(*) FROM wp_zsa_act_attempts' ), orphans() );
check( 0 === orphans(), 'delete all during a paused save leaves no score without a code' );

$GLOBALS['wpdb']->query( 'DROP TABLE IF EXISTS wp_zsa_act_attempts, wp_zsa_act_codes' );
echo "OK $checks\n";
