<?php
// Tests for the ZornScience SEO Head and ZornScience Learning Resource WordPress plugins, run by
// tests/unit/seo-head.test.js with `php`. WordPress is replaced by small stand-ins. Prints "OK n" on success;
// any failed check exits with status 1. Pass a case name: home, es, skipped, lesson, lr, lr-paths.

define( 'ABSPATH', __DIR__ . '/' );
$case = $argv[1] ?? 'home';
$n    = 0;
function check( $cond, $msg ) { global $n; $n++; if ( ! $cond ) { fwrite( STDERR, "FAIL: $msg\n" ); exit( 1 ); } }

$GLOBALS['hooks'] = array();
function add_filter( $t, $cb, $p = 10, $a = 1 ) { $GLOBALS['hooks'][ $t ][] = $cb; }
function add_action( $t, $cb, $p = 10, $a = 1 ) { add_filter( $t, $cb ); }
function apply_filters( $t, $v ) { foreach ( $GLOBALS['hooks'][ $t ] ?? array() as $cb ) { $v = $cb( $v ); } return $v; }
function home_url( $p = '' ) { return 'https://zornscience.org' . $p; }
function trailingslashit( $s ) { return rtrim( $s, '/' ) . '/'; }
function wp_json_encode( $d, $f = 0 ) { return json_encode( $d, $f ); }
function wp_strip_all_tags( $s ) { return trim( strip_tags( (string) $s ) ); }
function get_bloginfo( $k ) { return 'Free science lessons, labs, and practice for students and teachers'; }
function wp_get_document_title() { return 'ZornScience en español | Lecciones y laboratorios gratuitos de ciencias'; }
function get_the_title( $p ) { return $p->post_title; }
function get_permalink( $p ) { return 'https://zornscience.org' . $p->path; }
function get_post_time( $f, $g, $p ) { return '2026-10-25T18:35:57+00:00'; }
function get_post_meta( $id, $k, $s ) {
	if ( 'zs_last_reviewed' === $k ) { return $GLOBALS['reviewed'] ?? ''; }
	return 'es' === $GLOBALS['page']->lang ? 'Lecciones, videos y laboratorios gratuitos.' : 'Free lessons and labs.';
}
function get_post_modified_time( $f, $g, $id ) { return 'Y-m-d' === $f ? '2026-12-02' : '1796176718'; }
function has_excerpt( $p ) { return false; }
function get_the_excerpt( $p ) { return ''; }
function is_singular() { return true; }
function get_queried_object() { return $GLOBALS['page']; }
function is_front_page() { return '/' === $GLOBALS['page']->path; }
function is_feed() { return false; }
function is_admin() { return false; }
function get_option( $k, $d = false ) { return $d; }
function is_multisite() { return false; }
class WP_Post { public $ID = 1, $post_status = 'publish', $post_title = '', $post_content = '', $path = '/', $lang = 'en'; }
function page( $path, $title, $content, $lang = 'en' ) { $p = new WP_Post(); $p->path = $path; $p->post_title = $title; $p->post_content = $content; $p->lang = $lang; return $p; }

$VID = '<iframe src="https://www.youtube.com/embed/KCzdkZAL_7A"></iframe>';
require dirname( __DIR__, 2 ) . '/wordpress/zornscience-seo-head/zornscience-seo-head.php';
require dirname( __DIR__, 2 ) . '/wordpress/zornscience-learning-resource/zornscience-learning-resource.php';

function out( $fn ) { ob_start(); $fn(); return ob_get_clean(); }
function blocks( $html ) { preg_match_all( '~<script type="application/ld\+json"[^>]*>(.*?)</script>~s', $html, $m ); return array_map( function ( $j ) { return json_decode( $j, true ); }, $m[1] ); }

switch ( $case ) {
	case 'home':
		$GLOBALS['page'] = page( '/', 'Home', $VID );
		$html = out( 'zs_seo_output_site_graph' );
		$g    = blocks( $html )[0]['@graph'];
		check( 'Organization' === $g[0]['@type'] && 'WebSite' === $g[1]['@type'], 'graph holds Organization and WebSite' );
		check( 'https://zornscience.org/#organization' === $g[0]['@id'], 'organization id kept' );
		foreach ( array( 'https://www.instagram.com/zornscience', 'https://www.youtube.com/@ZornScience', 'https://www.facebook.com/profile.php?id=61596944203703', 'https://github.com/zornscience' ) as $u ) {
			check( in_array( $u, $g[0]['sameAs'], true ), "sameAs has $u" );
		}
		check( 'https://zornscience.org/about/#nick-zorn' === $g[0]['founder']['@id'] && 'Nick Zorn' === $g[0]['founder']['name'], 'founder links to the About person' );
		check( false !== strpos( $g[0]['description'], 'biology' ), 'organization description names biology' );
		check( 'Free science lessons, labs, and practice for students and teachers' === $g[1]['description'], 'WebSite description follows the site tagline' );
		check( 'https://zornscience.org/#organization' === $g[1]['publisher']['@id'], 'website publisher points at the organization' );
		// The other emitter's block is removed; unrelated blocks and this plugin's own block stay.
		$foreign = '<script type="application/ld+json">{"@context":"https:\/\/schema.org","@graph":[{"@type":"Organization","@id":"https:\/\/zornscience.org\/#organization","name":"ZornScience"}]}</script>';
		$other   = '<script type="application/ld+json">{"@context":"https:\/\/schema.org","@graph":[{"@type":"BreadcrumbList"}]}</script>';
		$page    = '<head>' . $foreign . $other . $html . '</head>';
		$clean   = zs_seo_strip_foreign_site_graph( $page );
		check( false === strpos( $clean, '"name":"ZornScience"}]}</script>' ), 'foreign Organization block removed' );
		check( false !== strpos( $clean, 'BreadcrumbList' ), 'other JSON-LD blocks kept' );
		check( false !== strpos( $clean, 'zs-site-schema' ), 'own block kept' );
		check( 1 === count( blocks( $clean ) ) - 1, 'one Organization graph plus the breadcrumb remain' );
		check( $clean === zs_seo_strip_foreign_site_graph( $clean ), 'nothing changes when the foreign block is absent' );
		$bad = '<script type="application/ld+json">not json</script>';
		check( $bad === zs_seo_strip_foreign_site_graph( $bad ), 'a block that is not JSON is left alone' );
		break;

	case 'es':
		$GLOBALS['page'] = page( '/es/', 'ZornScience en español', $VID, 'es' );
		add_filter( 'zs_seo_video_details', function ( $d ) {
			$d['KCzdkZAL_7A'] = array( 'description' => 'Real video description.', 'uploadDate' => '2026-09-14', 'duration' => 'PT7M42S' );
			return $d;
		} );
		$wp = blocks( out( 'zs_seo_output_webpage_schema' ) )[0];
		check( 'WebPage' === $wp['@type'] && 'https://zornscience.org/es/#webpage' === $wp['@id'], 'WebPage node on /es/' );
		check( 'es-MX' === $wp['inLanguage'], 'WebPage is Spanish' );
		check( 'https://zornscience.org/#website' === $wp['isPartOf']['@id'], 'WebPage is part of the WebSite' );
		check( 'https://zornscience.org/es/#video-KCzdkZAL_7A' === $wp['video'][0]['@id'], 'WebPage points at the page video' );
		check( 0 === strpos( $wp['description'], 'Lecciones' ), 'WebPage description is Spanish' );
		$v = blocks( out( 'zs_seo_output_video_schema' ) )[0];
		check( 'Real video description.' === $v['description'], 'video uses its own description' );
		check( '2026-09-14' === $v['uploadDate'], 'video uses its real upload date' );
		check( 'PT7M42S' === $v['duration'], 'video has a duration' );
		check( $v['@id'] === $wp['video'][0]['@id'], 'WebPage and VideoObject share the video id' );
		break;

	case 'lesson':
		$GLOBALS['page'] = page( '/science/chemistry/unit-1/ions/', 'Ions', $VID );
		$v = blocks( out( 'zs_seo_output_video_schema' ) )[0];
		check( 'Free lessons and labs.' === $v['description'], 'no details: falls back to the page description' );
		check( '2026-10-25T18:35:57+00:00' === $v['uploadDate'], 'no details: falls back to the page date' );
		check( ! isset( $v['duration'] ), 'no details: no duration' );
		check( '' === out( 'zs_seo_output_webpage_schema' ), 'no WebPage node outside /es/' );
		check( '' === out( 'zs_seo_output_site_graph' ), 'no site graph outside the home page' );
		break;

	case 'skipped':
		foreach ( array( '/science/physics/unit-2/net-force/', '/es/science/chemistry/unit-1/models-of-the-atom/' ) as $path ) {
			$GLOBALS['page'] = page( $path, 'Test page', $VID );
			check( '' === out( 'zs_seo_output_video_schema' ), "no VideoObject on $path" );
		}
		$GLOBALS['page'] = page( '/science/physics/unit-5-energy/friction-and-thermal-energy/', 'Friction and Thermal Energy', $VID );
		check( '' !== out( 'zs_seo_output_video_schema' ), 'the Friction test is finished: its video has a VideoObject' );
		break;

	case 'lr':
		$facts = array( 'url' => 'https://zornscience.org/science/chemistry/unit-1/ions/', 'title' => 'Ions', 'description' => 'd', 'published' => 1790000000, 'modified' => 0 );
		$ctx   = array( 'kind' => 'lesson', 'lang' => 'en', 'course' => 'Chemistry' );
		$d     = zs_lr_build_schema( $ctx, $facts );
		check( $d['dateModified'] === $d['datePublished'], 'no reviewed date: dateModified is the publish date' );
		$facts['modified'] = 1795000000;
		$d = zs_lr_build_schema( $ctx, $facts );
		check( gmdate( 'c', 1795000000 ) === $d['dateModified'], 'reviewed date wins' );
		check( 'LearningResource' === $d['@type'], 'still a LearningResource' );
		// Where the date comes from (zs_lr_schema_modified_ts): reviewed date, else the page's modified time.
		unset( $GLOBALS['reviewed'] );
		check( 1796176718 === zs_lr_schema_modified_ts( 1, 'lab' ), 'lab with no reviewed date: the modified time' );
		check( 1796176718 === zs_lr_schema_modified_ts( 1, 'unit' ), 'unit with no reviewed date: the modified time' );
		check( 0 === zs_lr_modified_ts( 1, 'lab' ), 'the visible date on a lab still needs a reviewed date' );
		$GLOBALS['reviewed'] = '2026-11-14';
		check( strtotime( '2026-11-14 12:00:00 UTC' ) === zs_lr_schema_modified_ts( 1, 'lab' ), 'a reviewed date wins over the modified time' );
		break;

	case 'lr-paths':
		// Path, kind and course. Every page is checked in English and under /es/.
		foreach ( array(
			array( '/science/physics-1/unit-5-torque-and-rotational-dynamics/5-3-torque/', 'lesson', 'Physics 1' ),
			array( '/science/physics-1/unit-8-fluids/', 'unit', 'Physics 1' ),
			array( '/science/college-biology/unit-1-chemistry-of-life/1-7-proteins/', 'lesson', 'College Biology' ),
			array( '/science/college-biology/unit-1-chemistry-of-life/', 'unit', 'College Biology' ),
			array( '/science/physics/unit-5-energy/friction-and-thermal-energy/', 'lesson', 'Physics' ),
			array( '/teaching/virtual-labs/biology/', 'virtual-labs', 'Biology' ),
			array( '/teaching/virtual-labs/chemistry/', 'virtual-labs', 'Chemistry' ),
			array( '/teaching/virtual-labs/physics/', 'virtual-labs', 'Physics' ),
		) as $row ) {
			foreach ( array( 'en' => $row[0], 'es' => '/es' . $row[0] ) as $lang => $path ) {
				$ctx = zs_lr_context_for_path( $path );
				check( $ctx && $row[1] === $ctx['kind'] && $row[2] === $ctx['course'] && $lang === $ctx['lang'], "kind, course and language of $path" );
				check( ( 'lesson' === $row[1] ) === $ctx['byline'], "byline only on lessons: $path" );
			}
		}
		foreach ( array(
			'/science/college-biology/',
			'/science/physics/unit-2-forces-and-newtons-laws/net-force/',
			'/es/science/chemistry/unit-2-quantum/models-of-the-atom/',
			'/teaching/virtual-labs/other/',
			'/teaching/curriculum-guides/physics-1/unit-8-fluids/',
		) as $path ) {
			check( null === zs_lr_context_for_path( $path ), "no markup on $path" );
		}
		break;
}
echo "OK $n\n";
