<?php
// Tests that the ZornScience Tutor drops EXIF and GPS data from uploaded photos before they go to Anthropic,
// run by tests/unit/tutor-photo-exif.test.js with `php`. WordPress is replaced by small stand-ins.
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
class WP_Error { public $code; function __construct( $c = '', $m = '' ) { $this->code = $c; } }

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

// A small JPEG carrying a camera make and GPS coordinates in its EXIF block.
$orig = base64_decode( '/9j/4AAQSkZJRgABAQAAAQABAAD/4QCeRXhpZgAATU0AKgAAAAgAAgEPAAIAAAAKAAAAJoglAAQAAAABAAAAMAAAAABTZWNyZXRDYW0AAAQAAQACAAAAAk4AAAAAAgAFAAAAAwAAAGYAAwACAAAAAlcAAAAABAAFAAAAAwAAAH4AAAAAAAAAKQAAAAEAAAAfAAAAAQAAAAAAAAABAAAAWAAAAAEAAAAFAAAAAQAAAAAAAAAB/9sAQwAIBgYHBgUIBwcHCQkICgwUDQwLCwwZEhMPFB0aHx4dGhwcICQuJyAiLCMcHCg3KSwwMTQ0NB8nOT04MjwuMzQy/9sAQwEJCQkMCwwYDQ0YMiEcITIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIy/8AAEQgAWgB4AwEiAAIRAQMRAf/EAB8AAAEFAQEBAQEBAAAAAAAAAAABAgMEBQYHCAkKC//EALUQAAIBAwMCBAMFBQQEAAABfQECAwAEEQUSITFBBhNRYQcicRQygZGhCCNCscEVUtHwJDNicoIJChYXGBkaJSYnKCkqNDU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6g4SFhoeIiYqSk5SVlpeYmZqio6Slpqeoqaqys7S1tre4ubrCw8TFxsfIycrS09TV1tfY2drh4uPk5ebn6Onq8fLz9PX29/j5+v/EAB8BAAMBAQEBAQEBAQEAAAAAAAABAgMEBQYHCAkKC//EALURAAIBAgQEAwQHBQQEAAECdwABAgMRBAUhMQYSQVEHYXETIjKBCBRCkaGxwQkjM1LwFWJy0QoWJDThJfEXGBkaJicoKSo1Njc4OTpDREVGR0hJSlNUVVZXWFlaY2RlZmdoaWpzdHV2d3h5eoKDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uLj5OXm5+jp6vLz9PX29/j5+v/aAAwDAQACEQMRAD8A5CiiivFP0wKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigAooooAKKKKACiiigD//Z' );
check( false !== strpos( $orig, 'Exif' ) && false !== strpos( $orig, 'SecretCam' ), 'the test photo has EXIF data' );

$r = zst_validate_image( array( 'data' => base64_encode( $orig ) ) );
check( is_array( $r ), 'the photo is accepted' );
$out = base64_decode( $r['data'] );
check( 'image/jpeg' === $r['media_type'], 'it goes on as a JPEG' );
check( false === strpos( $out, 'Exif' ), 'no EXIF block is left' );
check( false === strpos( $out, 'SecretCam' ), 'the camera make is gone' );
check( ! function_exists( 'exif_read_data' ) || false === @exif_read_data( 'data://image/jpeg;base64,' . base64_encode( $out ), 'GPS' ) || empty( @exif_read_data( 'data://image/jpeg;base64,' . base64_encode( $out ), 'GPS', true )['GPS'] ), 'no GPS tags are left' );
$info = getimagesizefromstring( $out );
check( 120 === $info[0] && 90 === $info[1], 'the picture itself is kept' );

echo "OK $n\n";
