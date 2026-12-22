<?php
// Tests for the ZornScience Language WordPress plugin, run by tests/unit/language.test.js with `php`.
// WordPress is replaced by small stand-ins below. Prints "OK n" on success; any failed check exits with status 1.

define( 'ABSPATH', __DIR__ . '/' );
define( 'DAY_IN_SECONDS', 86400 );

$GLOBALS['zsl_hooks'] = array();
function add_filter( $tag, $cb, $priority = 10, $args = 1 ) { $GLOBALS['zsl_hooks'][ $tag ][] = array( $cb, $args ); }
function add_action( $tag, $cb, $priority = 10, $args = 1 ) { add_filter( $tag, $cb, $priority, $args ); }
function zsl_apply( $tag, ...$args ) {
	$value = $args[0] ?? null;
	foreach ( $GLOBALS['zsl_hooks'][ $tag ] ?? array() as $hook ) {
		$args[0] = $value = $hook[0]( ...array_slice( $args, 0, $hook[1] ) );
	}
	return $value;
}
function zsl_do( $tag ) { foreach ( $GLOBALS['zsl_hooks'][ $tag ] ?? array() as $hook ) { $hook[0](); } }
function esc_url( $u ) { return htmlspecialchars( $u, ENT_QUOTES ); }
function esc_html( $t ) { return htmlspecialchars( $t, ENT_QUOTES ); }

// Pages: id => [ slug, parent, title ]. Spanish twins exist for Atomic Structure and Ions, not Average Atomic Mass.
$GLOBALS['zsl_pages'] = array(
	7 => array( 'home', 0, 'Home' ), 8 => array( 'science', 0, 'Science' ), 29 => array( 'chemistry', 8, 'Chemistry' ),
	32 => array( 'unit-1-atomic-structure', 29, 'Atomic Structure' ), 33 => array( 'unit-2-quantum', 29, 'Quantum' ),
	500 => array( 'atomic-structure', 32, 'Atomic Structure' ), 501 => array( 'ions', 32, 'Ions' ), 502 => array( 'average-atomic-mass', 32, 'Average Atomic Mass' ),
	9 => array( 'teaching', 0, 'Teaching' ), 3611 => array( 'virtual-labs', 9, 'Virtual Labs' ), 4524 => array( 'chemistry', 3611, 'Chemistry Virtual Labs' ),
	4650 => array( 'es', 0, 'ZornScience en español' ), 4651 => array( 'science', 4650, 'Ciencias' ), 4652 => array( 'chemistry', 4651, 'Química' ),
	4653 => array( 'unit-1-atomic-structure', 4652, 'Estructura atómica' ), 4654 => array( 'atomic-structure', 4653, 'Estructura del átomo' ),
	4655 => array( 'ions', 4653, 'Iones' ),
	837 => array( 'lab-notes', 0, 'Lab Notes' ), 7667 => array( 'lab-notes', 4650, 'Notas de laboratorio' ),
	7672 => array( '100-miles-around-kane-county', 7667, '100 millas alrededor del condado de Kane' ),
);
// Blog posts (Lab Notes): id => [ slug, permalink path, title ]. The century ride has a Spanish page; the AVID visit does not.
$GLOBALS['zsl_posts'] = array(
	900 => array( '100-miles-around-kane-county', '2026/10/10/100-miles-around-kane-county', '100 Miles Around Kane County' ),
	901 => array( 'avid-seniors-visit', '2026/10/19/avid-seniors-visit', 'AVID Seniors Visit' ),
);
// The page being viewed: a Spanish lesson by default, or an ID passed on the command line.
$GLOBALS['zsl_current'] = isset( $argv[1] ) ? (int) $argv[1] : 4655;
function get_page_uri( $p ) {
	$id = is_object( $p ) ? $p->ID : $p;
	$parts = array();
	while ( $id ) { array_unshift( $parts, $GLOBALS['zsl_pages'][ $id ][0] ); $id = $GLOBALS['zsl_pages'][ $id ][1]; }
	return implode( '/', $parts );
}
function get_posts( $a ) {
	$out = array();
	if ( 'post' === $a['post_type'] ) {
		foreach ( $GLOBALS['zsl_posts'] as $id => $p ) { $out[] = (object) array( 'ID' => $id, 'post_name' => $p[0], 'post_title' => $p[2] ); }
		return $out;
	}
	foreach ( $GLOBALS['zsl_pages'] as $id => $p ) { $out[] = (object) array( 'ID' => $id, 'post_title' => $p[2], 'post_parent' => $p[1] ); }
	return $out;
}
function get_permalink( $p ) { $id = is_object( $p ) ? $p->ID : $p; return 'https://zornscience.org/' . $GLOBALS['zsl_posts'][ $id ][1] . '/'; }
function get_option( $k ) { return array( 'page_on_front' => 7, 'page_for_posts' => 837 )[ $k ] ?? false; }
function is_front_page() { return 7 === $GLOBALS['zsl_current']; }
function is_home() { return 837 === $GLOBALS['zsl_current']; }
function is_page() { return isset( $GLOBALS['zsl_pages'][ $GLOBALS['zsl_current'] ] ) && ! is_home(); }
function is_singular( $t = '' ) { return isset( $GLOBALS['zsl_posts'][ $GLOBALS['zsl_current'] ] ); }
function get_queried_object() { $id = $GLOBALS['zsl_current']; return isset( $GLOBALS['zsl_posts'][ $id ] ) ? (object) array( 'ID' => $id, 'post_name' => $GLOBALS['zsl_posts'][ $id ][0] ) : null; }
function get_queried_object_id() { return $GLOBALS['zsl_current']; }
// Transients live in memory so the tests can see what is stored and cleared.
$GLOBALS['zsl_transients'] = array();
function get_transient( $k ) { return $GLOBALS['zsl_transients'][ $k ] ?? false; }
function set_transient( $k, $v ) { $GLOBALS['zsl_transients'][ $k ] = $v; return true; }
function delete_transient( $k ) { unset( $GLOBALS['zsl_transients'][ $k ] ); return true; }
function get_post_type( $id ) { return isset( $GLOBALS['zsl_pages'][ $id ] ) ? 'page' : ( isset( $GLOBALS['zsl_posts'][ $id ] ) ? 'post' : 'attachment' ); }
function home_url( $p = '' ) { return 'https://zornscience.org' . $p; }
function trailingslashit( $s ) { return rtrim( $s, '/' ) . '/'; }
function wp_parse_url( $u, $c = -1 ) { return parse_url( $u, $c ); }
function wp_get_post_parent_id( $id ) { return $GLOBALS['zsl_pages'][ $id ][1]; }
function get_post_field( $f, $id ) { return $GLOBALS['zsl_pages'][ $id ][2]; }
function is_admin() { return false; }
function is_feed() { return false; }
function is_preview() { return false; }
function wp_doing_ajax() { return false; }

require dirname( __DIR__, 2 ) . '/wordpress/zornscience-language/zornscience-language.php';

$checks = 0;
function check( $cond, $msg ) {
	global $checks;
	$checks++;
	if ( ! $cond ) { fwrite( STDERR, "FAIL: $msg\n" ); exit( 1 ); }
}

// Pure helpers.
check( zs_lang_twin_path( 'science/chemistry' ) === 'es/science/chemistry', 'English path pairs with es/' );
check( zs_lang_twin_path( 'es/science/chemistry' ) === 'science/chemistry', 'Spanish path pairs with English' );
check( zs_lang_twin_path( '' ) === 'es' && zs_lang_twin_path( 'es' ) === '', 'front page pairs with es' );
check( zs_lang_is_es_path( 'es' ) && zs_lang_is_es_path( 'es/x' ) && ! zs_lang_is_es_path( 'essays' ), 'es paths detected, essays is not' );
check( zs_lang_norm( "Forces and Newton&#8217;s Laws " ) === "Forces and Newton's Laws", 'titles normalized' );

$map  = zs_lang_map();

// 1.3.10: differently named Kami twins pair both ways.
check( zs_lang_twin_path( 'teaching/instructional-technology/kami/plans-privacy-troubleshooting' ) === 'es/teaching/instructional-technology/kami/planes-privacidad-solucion-de-problemas', 'Kami English page pairs with its Spanish slug' );
check( zs_lang_twin_path( 'es/teaching/instructional-technology/kami/planes-privacidad-solucion-de-problemas' ) === 'teaching/instructional-technology/kami/plans-privacy-troubleshooting', 'Kami Spanish page pairs back' );

// 1.3.10: links that open a new tab say so; others, and links that already say so, are unchanged.
$nt = zs_lang_mark_new_tab( '<p><a href="/a/" target="_blank" rel="noopener">Doc</a> <a href="/b/">Same tab</a> <a href="/c/" target="_blank">Guide (opens in a new tab)</a> <a href="/d/" target="_blank" aria-label="Video">x</a> <a href="/e/" target="_blank" aria-labelledby="h">y</a></p>', false );
check( false !== strpos( $nt, '<a href="/a/" target="_blank" rel="noopener">Doc<span class="zs-sr"> (opens in a new tab)</span></a>' ), 'new-tab link gets a hidden note' );
check( false !== strpos( $nt, '<a href="/b/">Same tab</a>' ), 'same-tab link unchanged' );
check( false !== strpos( $nt, 'Guide (opens in a new tab)</a>' ) && 1 === substr_count( $nt, 'zs-sr' ), 'link that already says so is unchanged' );
check( false !== strpos( $nt, 'aria-label="Video (opens in a new tab)">x</a>' ), 'aria-label gets the note' );
check( false !== strpos( $nt, 'aria-labelledby="h">y</a>' ), 'aria-labelledby link unchanged' );
check( false !== strpos( zs_lang_mark_new_tab( '<a href="/a/" target="_blank">PDF</a>', true ), 'PDF<span class="zs-sr"> (se abre en una pestaña nueva)</span></a>' ), 'Spanish note on Spanish pages' );
check( '<p>x</p>' === zs_lang_mark_new_tab( '<p>x</p>', false ), 'content without new-tab links unchanged' );
$js = '<script>var s = "<a href=\'/doc\' target=\'_blank\'>Doc</a>";</script><!-- <a href="/c" target="_blank">c</a> --><a href="/d" target="_blank">D</a>';
$nt = zs_lang_mark_new_tab( $js, false );
check( false !== strpos( $nt, '<script>var s = "<a href=\'/doc\' target=\'_blank\'>Doc</a>";</script><!-- <a href="/c" target="_blank">c</a> -->' ), 'links inside scripts and comments untouched' );
check( false !== strpos( $nt, '<a href="/d" target="_blank">D<span class="zs-sr"> (opens in a new tab)</span></a>' ), 'link after a script still gets the note' );
check( false !== strpos( zs_lang_mark_new_tab( "<a target='_blank' aria-label='Document'>Doc</a>", false ), "aria-label='Document (opens in a new tab)'>Doc</a>" ), 'single-quoted aria-label gets the note' );

// 1.3.10: search by language.
$GLOBALS['zsl_es_ids'] = zs_lang_es_page_ids( $map );
check( in_array( 4655, $GLOBALS['zsl_es_ids'], true ) && in_array( 4650, $GLOBALS['zsl_es_ids'], true ) && ! in_array( 501, $GLOBALS['zsl_es_ids'], true ), 'Spanish page IDs found, English left out' );
class ZSL_Query {
	public $vars = array(); public $search = true; public $main = true;
	function is_main_query() { return $this->main; }
	function is_search() { return $this->search; }
	function set( $k, $v ) { $this->vars[ $k ] = $v; }
	function get( $k ) { return $this->vars[ $k ] ?? ''; }
}
$q = new ZSL_Query();
zsl_apply( 'pre_get_posts', $q );
check( ! isset( $q->vars['post__in'] ) && $GLOBALS['zsl_es_ids'] === $q->vars['post__not_in'], 'a search from an English page leaves Spanish pages out' );
$_GET['zs_lang'] = 'es';
$q = new ZSL_Query();
zsl_apply( 'pre_get_posts', $q );
check( $GLOBALS['zsl_es_ids'] === $q->vars['post__in'] && ! isset( $q->vars['post__not_in'] ), 'a Spanish search returns only Spanish pages' );
$q = new ZSL_Query(); $q->search = false;
zsl_apply( 'pre_get_posts', $q );
check( array() === $q->vars, 'other queries untouched' );
unset( $_GET['zs_lang'] );
$search_html = '<form role="search" method="get" action="https://zornscience.org/"><input type="search" name="s" /></form>';
$search_out  = zsl_apply( 'render_block', $search_html, array( 'blockName' => 'core/search', 'attrs' => array() ) );
if ( zs_lang_is_spanish_page() ) {
	check( false !== strpos( $search_out, '<input type="hidden" name="zs_lang" value="es" /></form>' ), 'search box on a Spanish page sends zs_lang=es' );
} else {
	check( $search_html === $search_out, 'search box on an English page unchanged' );
}

// The maps are stored under fixed names and cleared only when a page or post changes (not rebuilt on every view).
zs_lang_post_map();
check( isset( $GLOBALS['zsl_transients']['zs_lang_map'], $GLOBALS['zsl_transients']['zs_lang_posts'] ) && 2 === count( $GLOBALS['zsl_transients'] ), 'page and post maps stored under fixed transient names' );
foreach ( $GLOBALS['zsl_hooks']['clean_post_cache'] as $hook ) { $hook[0]( 123456 ); }
check( 2 === count( $GLOBALS['zsl_transients'] ), 'an attachment change keeps the maps' );
foreach ( $GLOBALS['zsl_hooks']['clean_post_cache'] as $hook ) { $hook[0]( 501 ); }
check( array() === $GLOBALS['zsl_transients'], 'a page change clears both maps' );
zs_lang_post_map(); $GLOBALS['zsl_transients']['zs_lang_map'] = $map;
foreach ( $GLOBALS['zsl_hooks']['clean_post_cache'] as $hook ) { $hook[0]( 900 ); }
check( array() === $GLOBALS['zsl_transients'], 'a post change clears both maps' );
foreach ( array( 'page_on_front', 'page_for_posts', 'permalink_structure' ) as $option ) {
	$GLOBALS['zsl_transients'] = array( 'zs_lang_map' => $map, 'zs_lang_posts' => array() );
	foreach ( $GLOBALS['zsl_hooks'][ 'update_option_' . $option ] as $hook ) { $hook[0](); }
	check( array() === $GLOBALS['zsl_transients'], "changing $option clears both maps" );
}
$home = 'https://zornscience.org/';
$r    = zs_lang_localize_href( 'https://zornscience.org/science/chemistry/unit-1-atomic-structure/ions/', $map, 'zornscience.org', $home );
check( $r && $r[0] === 'https://zornscience.org/es/science/chemistry/unit-1-atomic-structure/ions/' && 'es' === $r[3], 'English link goes to published Spanish twin' );
$r = zs_lang_localize_href( '/es/science/chemistry/unit-1-atomic-structure/average-atomic-mass/#lesson', $map, 'zornscience.org', $home );
check( $r && $r[0] === '/science/chemistry/unit-1-atomic-structure/average-atomic-mass/#lesson' && 'fallback' === $r[3], 'unpublished Spanish link falls back to English, keeps fragment' );
check( null === zs_lang_localize_href( '/science/chemistry/unit-2-quantum/', $map, 'zornscience.org', $home ), 'English link without twin stays' );
check( null === zs_lang_localize_href( 'https://zornscience.org/wp-content/uploads/x.pdf', $map, 'zornscience.org', $home ), 'media left alone' );
check( null === zs_lang_localize_href( 'https://activities.zornscience.org/metals-lab/', $map, 'zornscience.org', $home ), 'activities left alone' );
check( null === zs_lang_localize_href( '#examples', $map, 'zornscience.org', $home ), 'anchors left alone' );
check( null === zs_lang_localize_href( 'mailto:a@b.c', $map, 'zornscience.org', $home ), 'mailto left alone' );
$r = zs_lang_localize_href( '/', $map, 'zornscience.org', $home );
check( $r && '/es/' === $r[0], 'home link goes to /es/' );

// Lab Notes: posts pair with Spanish pages under es/lab-notes/<slug>.
$twins = zs_lang_post_twins( $map, zs_lang_post_map(), zs_lang_blog_path() );
check( array( '2026/10/10/100-miles-around-kane-county' => 'es/lab-notes/100-miles-around-kane-county' ) === $twins, 'only the post with a Spanish page has a twin' );
$r = zs_lang_localize_href( 'https://zornscience.org/2026/10/10/100-miles-around-kane-county/', $map, 'zornscience.org', $home, $twins );
check( $r && 'https://zornscience.org/es/lab-notes/100-miles-around-kane-county/' === $r[0] && 'es' === $r[3], 'link to a translated post goes to its Spanish page' );
check( null === zs_lang_localize_href( '/2026/10/19/avid-seniors-visit/', $map, 'zornscience.org', $home, $twins ), 'link to an untranslated post stays' );
$r = zs_lang_localize_href( '/lab-notes/', $map, 'zornscience.org', $home, $twins );
check( $r && '/es/lab-notes/' === $r[0], 'Lab Notes index link goes to Notas de laboratorio' );

$header0 = '<div class="wp-block-group zs-header-tools"><nav class="wp-block-navigation zs-mobile-menu">M</nav></div>';
$block0  = array( 'blockName' => 'core/group', 'attrs' => array( 'className' => 'zs-header-tools' ) );
$blogs   = array(
	900  => array( 'en' => 'https://zornscience.org/2026/10/10/100-miles-around-kane-county/', 'es' => 'https://zornscience.org/es/lab-notes/100-miles-around-kane-county/', 'is_es' => false ),
	7672 => array( 'en' => 'https://zornscience.org/2026/10/10/100-miles-around-kane-county/', 'es' => 'https://zornscience.org/es/lab-notes/100-miles-around-kane-county/', 'is_es' => true ),
	837  => array( 'en' => 'https://zornscience.org/lab-notes/', 'es' => 'https://zornscience.org/es/lab-notes/', 'is_es' => false ),
	7667 => array( 'en' => 'https://zornscience.org/lab-notes/', 'es' => 'https://zornscience.org/es/lab-notes/', 'is_es' => true ),
);
if ( isset( $blogs[ $GLOBALS['zsl_current'] ] ) ) {
	$want = $blogs[ $GLOBALS['zsl_current'] ];
	check( $want === zs_lang_pair(), 'Lab Notes view pairs English and Spanish' );
	ob_start();
	zsl_do( 'wp_head' );
	$head = ob_get_clean();
	foreach ( array( 'en-US' => 'en', 'en' => 'en', 'es-MX' => 'es', 'es' => 'es', 'x-default' => 'en' ) as $code => $lang ) {
		check( false !== strpos( $head, 'hreflang="' . $code . '" href="' . $want[ $lang ] . '"' ), "hreflang $code on Lab Notes view" );
	}
	$out = zsl_apply( 'render_block', $header0, $block0 );
	check( false !== strpos( $out, 'class="zs-lang-toggle" href="' . ( $want['is_es'] ? $want['en'] : $want['es'] ) . '"' ), 'toggle links to the other language' );
	echo "OK $checks\n";
	exit( 0 );
}
if ( 901 === $GLOBALS['zsl_current'] ) {
	check( array( 'en' => 'https://zornscience.org/2026/10/19/avid-seniors-visit/', 'es' => null, 'is_es' => false ) === zs_lang_pair(), 'untranslated post has no Spanish URL' );
	ob_start();
	zsl_do( 'wp_head' );
	check( false === strpos( ob_get_clean(), 'hreflang' ), 'no hreflang on an untranslated post' );
	check( $header0 === zsl_apply( 'render_block', $header0, $block0 ), 'no toggle on an untranslated post' );
	echo "OK $checks\n";
	exit( 0 );
}

// English pages and the front page (run with an ID): a toggle only when the Spanish twin is published.
$header = '<div class="wp-block-group zs-header-tools"><nav class="zs-desktop-menu">D</nav><nav class="wp-block-navigation zs-mobile-menu">M</nav></div>';
$block  = array( 'blockName' => 'core/group', 'attrs' => array( 'className' => 'zs-header-tools' ) );
$mobile = '<nav class="wp-block-navigation zs-mobile-menu"><div class="wp-block-navigation__responsive-container-content"><form role="search"></form><ul class="wp-block-navigation__container"><li><a href="/science/">Lessons</a><ul class="wp-block-navigation__submenu-container"><li>x</li></ul></li><li><a href="/tutor/">Tutor</a></li></ul></div></nav>';
$mblock = array( 'blockName' => 'core/navigation', 'attrs' => array( 'className' => 'zs-mobile-menu' ) );
if ( 4655 !== $GLOBALS['zsl_current'] ) {
	check( 'lang="en-US"' === zsl_apply( 'language_attributes', 'lang="en-US"' ), 'English lang unchanged' );
	check( ! in_array( 'zs-lang-es', zsl_apply( 'body_class', array() ), true ), 'no Spanish body class' );
	check( '<p>x</p>' === zsl_apply( 'render_block', '<p>x</p>', array( 'blockName' => 'core/post-content', 'attrs' => array() ) ), 'English content not marked' );
	$out = zsl_apply( 'render_block', $header, $block );
	ob_start();
	zsl_do( 'wp_head' );
	$head = ob_get_clean();
	if ( 502 === $GLOBALS['zsl_current'] ) {
		check( $header === $out, 'no toggle without a published Spanish twin' );
		check( $mobile === zsl_apply( 'render_block', $mobile, $mblock ), 'no phone menu switch without a published Spanish twin' );
		check( false === strpos( $head, 'hreflang' ), 'no hreflang without a twin' );
	} else {
		$es = 7 === $GLOBALS['zsl_current'] ? 'https://zornscience.org/es/' : 'https://zornscience.org/es/science/chemistry/unit-1-atomic-structure/atomic-structure/';
		check( false !== strpos( $out, 'class="zs-lang-toggle" href="' . $es . '"' ), 'toggle links to the Spanish twin' );
		check( false !== strpos( $out, '>Español<' ) && false !== strpos( $out, 'lang="es"' ), 'toggle text in Spanish' );
		check( false === strpos( $out, 'aria-label=' ) && false !== strpos( $out, '<span class="zs-lang-short">ES</span><span class="zs-sr"> (ver esta página en español)</span></a>' ), 'toggle name starts with its visible text' );
		check( false !== strpos( $head, 'hreflang="es-MX" href="' . $es . '"' ), 'hreflang es-MX' );
		$mout = zsl_apply( 'render_block', $mobile, $mblock );
		check( false !== strpos( $mout, '<a class="zs-lang-toggle-opt" href="' . $es . '" hreflang="es-MX" lang="es">' ), 'phone menu switch links to the Spanish twin' );
		check( false !== strpos( $mout, 'class="zs-lang-toggle-opt is-current"' ) && false !== strpos( $mout, 'aria-label="Language"' ), 'English marked current in the phone menu switch' );
		check( strpos( $mout, 'zs-lang-switch' ) > strpos( $mout, '/tutor/' ) && '</ul></div></nav>' === substr( $mout, -17 ), 'switch is the last item of the top-level menu list' );
		check( 1 === substr_count( $mout, 'zs-lang-switch' ), 'switch added once' );
		check( $mobile === zsl_apply( 'render_block', $mobile, array( 'blockName' => 'core/navigation', 'attrs' => array( 'className' => 'zs-desktop-menu' ) ) ), 'desktop menu gets no switch' );
	}
	echo "OK $checks\n";
	exit( 0 );
}

// Spanish lesson page: hooks.
check( 'lang="es-MX"' === zsl_apply( 'language_attributes', 'lang="en-US"' ), 'Spanish page lang is es-MX' );
check( in_array( 'zs-lang-es', zsl_apply( 'body_class', array() ), true ), 'Spanish body class' );
$header = '<div class="wp-block-group zs-header-tools"><nav class="zs-desktop-menu">D</nav><details><summary>Search</summary></details><nav class="wp-block-navigation zs-mobile-menu">M</nav></div>';
$block  = array( 'blockName' => 'core/group', 'attrs' => array( 'className' => 'zs-header-tools' ) );
$out    = zsl_apply( 'render_block', $header, $block );
check( false !== strpos( $out, 'class="zs-lang-toggle" href="https://zornscience.org/science/chemistry/unit-1-atomic-structure/ions/"' ), 'Spanish page toggle links to English twin' );
check( strpos( $out, 'zs-lang-toggle' ) < strpos( $out, 'zs-mobile-menu' ), 'toggle sits before the phone menu' );
check( false !== strpos( $out, '>English<' ) && false !== strpos( $out, '>EN<' ), 'toggle text' );
check( false === strpos( $out, 'aria-label=' ) && false !== strpos( $out, '<span class="zs-lang-short">EN</span><span class="zs-sr"> (view this page in English)</span></a>' ), 'Spanish page toggle name starts with its visible text' );
$mout = zsl_apply( 'render_block', $mobile, $mblock );
check( false !== strpos( $mout, '<a class="zs-lang-toggle-opt" href="https://zornscience.org/science/chemistry/unit-1-atomic-structure/ions/" hreflang="en-US" lang="en">' ), 'Spanish phone menu switch links to English twin' );
check( false !== strpos( $mout, '<a class="zs-lang-toggle-opt is-current" href="https://zornscience.org/es/science/chemistry/unit-1-atomic-structure/ions/" hreflang="es-MX" lang="es" aria-current="true">' ) && false !== strpos( $mout, 'aria-label="Idioma"' ), 'Español marked current in the Spanish phone menu switch' );
$content = zsl_apply( 'render_block', '<p>x</p>', array( 'blockName' => 'core/post-content', 'attrs' => array() ) );
check( ZS_LANG_CONTENT_START . '<p>x</p>' . ZS_LANG_CONTENT_END === $content, 'content is marked on Spanish pages' );
ob_start();
zsl_do( 'wp_head' );
$head = ob_get_clean();
check( false !== strpos( $head, 'hreflang="es-MX" href="https://zornscience.org/es/science/chemistry/unit-1-atomic-structure/ions/"' ), 'hreflang es-MX' );
check( false !== strpos( $head, 'hreflang="x-default" href="https://zornscience.org/science/chemistry/unit-1-atomic-structure/ions/"' ), 'hreflang x-default is English' );
check( false !== strpos( $head, 'hreflang="es" href="https://zornscience.org/es/science/chemistry/unit-1-atomic-structure/ions/"' ) && false !== strpos( $head, 'hreflang="en" href="https://zornscience.org/science/chemistry/unit-1-atomic-structure/ions/"' ), 'general es and en hreflang too' );
check( 'es_MX' === zsl_apply( 'jetpack_open_graph_tags', array( 'og:locale' => 'en_US' ) )['og:locale'], 'Open Graph locale is es_MX' );

// Whole page processing.
$page = '<html><head><style>.a>.b{x}</style><script>var s="<a href=\'/science/\'>Science</a>";</script></head><body>'
	. '<nav><a href="/"><span>Home</span></a><a href="/science/"><span>Science Lessons</span></a><a href="/science/"><span>Lessons</span></a>'
	. '<a href="/science/chemistry/unit-1-atomic-structure/"><span>Atomic Structure</span></a>'
	. '<a href="/science/chemistry/unit-2-quantum/"><span>Quantum</span></a>'
	. '<a href="/teaching/virtual-labs/chemistry/"><span>Chemistry</span></a></nav>'
	. '<details><summary>Search</summary><input placeholder="Search lessons, labs, topics"/></details>'
	. '<p class="zs-back-link"><a href="https://zornscience.org/science/chemistry/">&larr; All Chemistry Units</a></p>'
	. '<ul class="wp-block-page-list"><li class="wp-block-pages-list__item"><a class="wp-block-pages-list__item__link" href="https://zornscience.org/science/chemistry/unit-1-atomic-structure/ions/">Ions</a></li>'
	. '<li class="wp-block-pages-list__item"><a class="wp-block-pages-list__item__link" href="https://zornscience.org/science/chemistry/unit-1-atomic-structure/average-atomic-mass/">Average Atomic Mass</a></li></ul>'
	. '<p class="zs-lesson-label has-navy-color"><a href="https://zornscience.org/science/chemistry/">Chemistry</a> · Atomic Structure</p>'
	. ZS_LANG_CONTENT_START . '<p>Units and Search stay. <a href="https://zornscience.org/es/science/chemistry/unit-1-atomic-structure/average-atomic-mass/">siguiente</a></p>' . ZS_LANG_CONTENT_END
	. '<footer><h4>Explore</h4><p>Nick Zorn. Materials licensed under <a href="https://creativecommons.org/">CC</a> unless otherwise noted.</p></footer></body></html>';
$page = str_replace( '</body>', '<ul><li class="zs-lang-switch"><div><a class="zs-lang-toggle-opt" href="https://zornscience.org/science/chemistry/unit-1-atomic-structure/ions/" lang="en"><span>English</span></a></div></li></ul></body>', $page );
$out = zs_lang_process_page( $page, array(
	'map' => $map, 'site_host' => 'zornscience.org', 'home' => $home,
	'current_url' => 'https://zornscience.org/es/science/chemistry/unit-1-atomic-structure/ions/', 'unit_title' => 'Estructura atómica',
) );
check( false !== strpos( $out, '<style>.a>.b{x}</style>' ), 'styles untouched' );
check( false !== strpos( $out, 'var s="<a href=\'/science/\'>Science</a>";' ), 'scripts untouched' );
check( false !== strpos( $out, '<a href="/es/"><span>Inicio</span></a>' ), 'Home becomes Inicio and links to /es/' );
check( false !== strpos( $out, '<a href="/es/science/"><span>Lecciones de ciencias</span></a>' ), 'menu label translated' );
check( false !== strpos( $out, '<a href="/es/science/"><span>Lecciones</span></a>' ), 'short Lessons label translated' );
check( false !== strpos( $out, '<a href="/es/science/chemistry/unit-1-atomic-structure/"><span>Estructura atómica</span></a>' ), 'unit link and title swapped to Spanish' );
check( false !== strpos( $out, '<a href="/science/chemistry/unit-2-quantum/"><span>Quantum</span></a>' ), 'untranslated unit stays English' );
check( false !== strpos( $out, '<a href="/teaching/virtual-labs/chemistry/"><span>Química</span></a>' ), 'fixed labels translate even on English links' );
check( false !== strpos( $out, '<summary>Buscar</summary>' ) && false !== strpos( $out, 'placeholder="Busca lecciones, laboratorios y temas"' ), 'search translated' );
check( false !== strpos( $out, '← Todas las unidades de Química' ), 'back link translated' );
check( false !== strpos( zs_lang_translate_ui( '<p class="zs-back-link"><a href="https://zornscience.org/es/science/biology/">&larr; All Biology Units</a></p>' ), '>← Todas las unidades de Biología</a>' ), 'Biology back link translated' );
check( false !== strpos( $out, 'wp-block-pages-list__item current-menu-item"><a class="wp-block-pages-list__item__link" href="https://zornscience.org/es/science/chemistry/unit-1-atomic-structure/ions/" aria-current="page">Iones</a>' ), 'current sidebar item marked, title Spanish' );
check( false !== strpos( $out, 'href="https://zornscience.org/science/chemistry/unit-1-atomic-structure/average-atomic-mass/">Average Atomic Mass</a>' ), 'sidebar falls back to English for unpublished lesson' );
check( false !== strpos( $out, '<a href="https://zornscience.org/es/science/chemistry/">Química</a> · Estructura atómica</p>' ), 'lesson label in Spanish' );
check( false !== strpos( $out, '<p>Units and Search stay. <a href="https://zornscience.org/science/chemistry/unit-1-atomic-structure/average-atomic-mass/">siguiente</a></p>' ), 'content text untouched, link falls back' );
check( false !== strpos( $out, '<h4>Explora</h4>' ) && false !== strpos( $out, 'Materiales con licencia' ) && false !== strpos( $out, 'salvo que se indique lo contrario.' ), 'footer translated' );
check( false !== strpos( $out, '<a class="zs-lang-toggle-opt" href="https://zornscience.org/science/chemistry/unit-1-atomic-structure/ions/" lang="en"><span>English</span></a>' ), 'switch links are not rewritten to Spanish' );
check( false === strpos( $out, ZS_LANG_CONTENT_START ) && false === strpos( $out, ZS_LANG_CONTENT_END ), 'markers removed' );

// Screen reader labels in the header and phone menu, as the navigation block prints them; page content keeps its own text.
$labels = '<html><body><header><a class="zs-shop-link" href="https://shop.zornscience.org" aria-label="Shop ZornScience merchandise"><svg aria-hidden="true"></svg></a>'
	. '<nav class="zs-desktop-menu wp-block-navigation" aria-label="Navigation"><button aria-label="Chemistry submenu" class="wp-block-navigation-submenu__toggle"></button>'
	. '<button aria-label="Quantitative Skills submenu"></button><button aria-label="About submenu"></button></nav>'
	. '<nav class="is-responsive zs-mobile-menu wp-block-navigation" aria-label="Mobile Navigation" data-wp-context=\'{"overlayOpenedBy":{"click":false},"type":"overlay","roleAttribute":"","ariaLabel":"Menu"}\'>'
	. '<button aria-haspopup="dialog" aria-label="Open menu" class="wp-block-navigation__responsive-container-open"></button>'
	. '<button aria-label="Close menu" class="wp-block-navigation__responsive-container-close"></button></nav></header>'
	. ZS_LANG_CONTENT_START . '<p><button aria-label="Open menu">x</button></p>' . ZS_LANG_CONTENT_END . '</body></html>';
$out = zs_lang_process_page( $labels, array(
	'map' => $map, 'site_host' => 'zornscience.org', 'home' => $home,
	'current_url' => 'https://zornscience.org/es/science/chemistry/unit-1-atomic-structure/ions/', 'unit_title' => 'Estructura atómica',
) );
check( false !== strpos( $out, 'aria-label="Abrir menú" class="wp-block-navigation__responsive-container-open"' ) && false !== strpos( $out, 'aria-label="Cerrar menú"' ), 'phone menu buttons in Spanish' );
check( false !== strpos( $out, '"ariaLabel":"Menú"}' ), 'phone menu dialog label in Spanish' );
check( false !== strpos( $out, 'aria-label="Tienda de ZornScience"' ), 'shop link label in Spanish' );
check( false !== strpos( $out, 'aria-label="Navegación"' ) && false !== strpos( $out, 'aria-label="Navegación móvil"' ), 'menu landmarks in Spanish' );
check( false !== strpos( $out, 'aria-label="Submenú de Química"' ) && false !== strpos( $out, 'aria-label="Submenú de Habilidades cuantitativas"' ) && false !== strpos( $out, 'aria-label="Submenú de Acerca de"' ), 'submenu buttons in Spanish' );
check( false !== strpos( $out, '<p><button aria-label="Open menu">x</button></p>' ), 'labels inside page content untouched' );
check( false === strpos( $out, 'submenu"' ) && false === strpos( $out, 'Shop ZornScience' ), 'no English header labels left' );

// The skip link WordPress prints before the header, in Spanish on Spanish pages and untouched inside page content.
$skip = '<html><body><a class="skip-link screen-reader-text" id="wp-skip-link" href="#wp--skip-link--target">Skip to content</a><header></header>'
	. ZS_LANG_CONTENT_START . '<p>Skip to content</p>' . ZS_LANG_CONTENT_END . '</body></html>';
$out = zs_lang_process_page( $skip, array(
	'map' => $map, 'site_host' => 'zornscience.org', 'home' => $home,
	'current_url' => 'https://zornscience.org/es/science/chemistry/unit-1-atomic-structure/ions/', 'unit_title' => 'Estructura atómica',
) );
check( false !== strpos( $out, 'id="wp-skip-link" href="#wp--skip-link--target">Saltar al contenido</a>' ), 'skip link in Spanish' );
check( false !== strpos( $out, '<p>Skip to content</p>' ) && 1 === substr_count( $out, 'Skip to content' ), 'skip link wording inside page content untouched' );

// Menu and footer text that was still English on Spanish pages, as the site prints it.
$footer = '<html><body><nav><li class="wp-block-navigation-item"><a class="wp-block-navigation-item__content" href="/teaching/virtual-labs/biology/"><span class="wp-block-navigation-item__label">Biology</span></a></li></nav>'
	. '<form role="search"><label class="wp-block-search__label screen-reader-text" for="s1">Search ZornScience</label></form>'
	. '<footer><p class="has-small-font-size wp-block-paragraph">Science, teaching, and life outside the lab</p>'
	. '<span class="wp-block-social-link-label screen-reader-text">ZornScience on GitHub</span><span class="wp-block-social-link-label screen-reader-text">ZornScience on Instagram</span>'
	. '<span class="wp-block-social-link-label screen-reader-text">ZornScience on YouTube</span>'
	. '<ul><li><a href="/tutor/">ZornScience Tutor</a></li><li><a href="https://shop.zornscience.org">Shop ZornScience Merch</a></li></ul></footer>'
	. ZS_LANG_CONTENT_START . '<p>ZornScience Tutor</p>' . ZS_LANG_CONTENT_END . '</body></html>';
$out = zs_lang_process_page( $footer, array(
	'map' => $map, 'site_host' => 'zornscience.org', 'home' => $home,
	'current_url' => 'https://zornscience.org/es/science/chemistry/unit-1-atomic-structure/ions/', 'unit_title' => 'Estructura atómica',
) );
check( false !== strpos( $out, '<span class="wp-block-navigation-item__label">Biología</span>' ), 'Biology menu label in Spanish' );
check( false !== strpos( $out, 'screen-reader-text" for="s1">Buscar en ZornScience</label>' ), 'search field label in Spanish' );
check( false !== strpos( $out, '>Ciencia, enseñanza y la vida fuera del laboratorio</p>' ), 'footer tagline in Spanish' );
check( false !== strpos( $out, '>ZornScience en GitHub<' ) && false !== strpos( $out, '>ZornScience en Instagram<' ) && false !== strpos( $out, '>ZornScience en YouTube<' ), 'social link labels in Spanish' );
check( false !== strpos( $out, '>Tutor de ZornScience</a>' ) && false !== strpos( $out, '>Tienda de ZornScience</a>' ), 'footer tutor and shop links in Spanish' );
check( false !== strpos( $out, '<p>ZornScience Tutor</p>' ), 'page content keeps its own wording' );

// The activities catalog link in the shared footer opens the Spanish catalog; links in page content and to single activities are left alone.
$catalog = '<html><body><footer><ul><li><a href="https://activities.zornscience.org/">Practice Activities</a></li></ul></footer>'
	. '<p><a href="https://activities.zornscience.org/periodic-table/">Tabla</a></p>'
	. ZS_LANG_CONTENT_START . '<p><a href="https://activities.zornscience.org/">Actividades</a></p>' . ZS_LANG_CONTENT_END . '</body></html>';
$out = zs_lang_process_page( $catalog, array(
	'map' => $map, 'site_host' => 'zornscience.org', 'home' => $home,
	'current_url' => 'https://zornscience.org/es/science/chemistry/unit-1-atomic-structure/ions/', 'unit_title' => 'Estructura atómica',
) );
check( false !== strpos( $out, '<a href="https://activities.zornscience.org/?lang=es">Actividades de práctica</a>' ), 'footer catalog link opens the Spanish catalog' );
check( false !== strpos( $out, 'href="https://activities.zornscience.org/periodic-table/"' ), 'links to single activities unchanged' );
check( false !== strpos( $out, '<p><a href="https://activities.zornscience.org/">Actividades</a></p>' ), 'catalog link in page content unchanged' );

// Opt-out: hreflang="en" and zs-no-translate links keep their English target on Spanish pages.
$optout = '<p><a href="https://zornscience.org/science/chemistry/unit-1-atomic-structure/ions/" hreflang="en">English</a> '
	. '<a class="x zs-no-translate" href="/science/chemistry/unit-1-atomic-structure/ions/">English 2</a> '
	. '<a href="/science/chemistry/unit-1-atomic-structure/ions/">Normal</a></p>';
$out = zs_lang_rewrite_links( $optout, $map, 'zornscience.org', $home );
check( false !== strpos( $out, 'href="https://zornscience.org/science/chemistry/unit-1-atomic-structure/ions/" hreflang="en"' ), 'hreflang=en link left alone' );
check( false !== strpos( $out, 'zs-no-translate" href="/science/chemistry/unit-1-atomic-structure/ions/"' ), 'zs-no-translate link left alone' );
check( false !== strpos( $out, 'href="/es/science/chemistry/unit-1-atomic-structure/ions/">Normal' ), 'normal link still localized' );

echo "OK $checks\n";
