<?php
/**
 * Plugin Name: ZornScience Language
 * Description: Connects the Spanish pages under /es/ to their English twins (including Lab Notes posts and their Spanish pages under /es/lab-notes/): a language toggle in the header, Spanish menus, sidebars and labels on Spanish pages, links that fall back to English until a Spanish page is published, and hreflang tags for search engines.
 * Version: 1.3.11
 * Author: Nick Zorn
 * License: GPL-2.0-or-later
 * Requires at least: 6.4
 * Requires PHP: 7.4
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'ZS_LANG_VERSION', '1.3.11' );
define( 'ZS_LANG_BLOG_PATH', 'lab-notes' );
define( 'ZS_LANG_ES_ROOT', 'es' );
define( 'ZS_LANG_CONTENT_START', '<!--zs-lang-content-start-->' );
define( 'ZS_LANG_CONTENT_END', '<!--zs-lang-content-end-->' );

/* -------------------------------------------------------------------------
 * Fixed interface text shown on Spanish pages (menus, sidebars, footer).
 * Keys are matched against whole text nodes outside the page content.
 * ---------------------------------------------------------------------- */
function zs_lang_ui_strings() {
	return array(
		'Home'                                        => 'Inicio',
		'Science Lessons'                             => 'Lecciones de ciencias',
		'Lessons'                                     => 'Lecciones',
		'Science'                                     => 'Ciencias',
		'Chemistry'                                   => 'Química',
		'AP Chemistry'                                => 'Química AP',
		'Physics'                                     => 'Física',
		'Biology'                                     => 'Biología',
		'Quantitative Skills'                        => 'Habilidades cuantitativas',
		'Numbers'                                     => 'Números',
		'Units'                                       => 'Unidades',
		'Ratios and Percents'                         => 'Razones y porcentajes',
		'Equations'                                   => 'Ecuaciones',
		'Graphs and Change'                           => 'Gráficas y cambio',
		'Advanced Tools'                              => 'Herramientas avanzadas',
		'Students'                                    => 'Estudiantes',
		'Teachers'                                    => 'Maestros',
		'Teaching'                                    => 'Enseñanza',
		'ACT Prep'                                    => 'Preparación para el ACT',
		'Virtual Labs'                                => 'Laboratorios virtuales',
		'Physical Labs'                               => 'Laboratorios presenciales',
		'Classroom Strategies'                        => 'Estrategias para el aula',
		'Next-Day Notes'                              => 'Apuntes del día siguiente',
		'Brain Breaks'                                => 'Pausas activas',
		'Instructional Technology'                    => 'Tecnología educativa',
		'ACT Practice'                                => 'Práctica para el ACT',
		'ACT Question Generator'                      => 'Generador de preguntas del ACT',
		'Practice Activities'                         => 'Actividades de práctica',
		'About'                                       => 'Acerca de',
		'Contact'                                     => 'Contacto',
		'Student Privacy'                             => 'Privacidad de los estudiantes',
		'Lab Notes'                                   => 'Notas de laboratorio',
		'Explore'                                     => 'Explora',
		'Buy Me a Coffee'                             => 'Invítame un café',
		'Shop ZornScience Merch'                      => 'Tienda de ZornScience',
		'ZornScience Tutor'                           => 'Tutor de ZornScience',
		'ZornScience on GitHub'                       => 'ZornScience en GitHub',
		'ZornScience on Instagram'                    => 'ZornScience en Instagram',
		'ZornScience on YouTube'                      => 'ZornScience en YouTube',
		'Unit Overview'                               => 'Resumen de la unidad',
		'← All Chemistry Units'                       => '← Todas las unidades de Química',
		'← All AP Chemistry Units'                    => '← Todas las unidades de Química AP',
		'← All Physics Units'                         => '← Todas las unidades de Física',
		'← All Biology Units'                         => '← Todas las unidades de Biología',
		'← All Quantitative Skills'                   => '← Todas las habilidades cuantitativas',
		'Chemistry, teaching, and life outside the lab' => 'Química, enseñanza y la vida fuera del laboratorio',
		'Science, teaching, and life outside the lab' => 'Ciencia, enseñanza y la vida fuera del laboratorio',
		'Skip to content'                             => 'Saltar al contenido',
		'Search'                                      => 'Buscar',
		'Search ZornScience'                          => 'Buscar en ZornScience',
		'Nick Zorn. Materials licensed under'         => 'Nick Zorn. Materiales con licencia',
		'unless otherwise noted.'                     => 'salvo que se indique lo contrario.',
	);
}

/*
 * Attribute text on Spanish pages: the search box, and the labels screen readers read for the header,
 * the phone menu and the menu's submenu buttons. "ariaLabel" is the phone menu dialog's label, which the
 * navigation block keeps in its data-wp-context JSON.
 */
function zs_lang_attr_strings() {
	return array(
		'placeholder="Search lessons, labs, topics"'   => 'placeholder="Busca lecciones, laboratorios y temas"',
		'aria-label="Search ZornScience"'              => 'aria-label="Buscar en ZornScience"',
		'aria-label="Search"'                          => 'aria-label="Buscar"',
		'aria-label="Open menu"'                       => 'aria-label="Abrir menú"',
		'aria-label="Close menu"'                      => 'aria-label="Cerrar menú"',
		'"ariaLabel":"Menu"'                           => '"ariaLabel":"Menú"',
		'aria-label="Shop ZornScience merchandise"'    => 'aria-label="Tienda de ZornScience"',
		'aria-label="Navigation"'                      => 'aria-label="Navegación"',
		'aria-label="Mobile Navigation"'               => 'aria-label="Navegación móvil"',
		'aria-label="Lessons submenu"'                 => 'aria-label="Submenú de Lecciones"',
		'aria-label="Chemistry submenu"'               => 'aria-label="Submenú de Química"',
		'aria-label="AP Chemistry submenu"'            => 'aria-label="Submenú de Química AP"',
		'aria-label="Physics submenu"'                 => 'aria-label="Submenú de Física"',
		'aria-label="Biology submenu"'                 => 'aria-label="Submenú de Biología"',
		'aria-label="Quantitative Skills submenu"'     => 'aria-label="Submenú de Habilidades cuantitativas"',
		'aria-label="Students submenu"'                => 'aria-label="Submenú de Estudiantes"',
		'aria-label="Teachers submenu"'                => 'aria-label="Submenú de Maestros"',
		'aria-label="Virtual Labs submenu"'            => 'aria-label="Submenú de Laboratorios virtuales"',
		'aria-label="Physical Labs submenu"'           => 'aria-label="Submenú de Laboratorios presenciales"',
		'aria-label="Classroom Strategies submenu"'    => 'aria-label="Submenú de Estrategias para el aula"',
		'aria-label="About submenu"'                   => 'aria-label="Submenú de Acerca de"',
		// The activities catalog link in the shared menus and footer opens the Spanish catalog (Style Kit section 4).
		'href="https://activities.zornscience.org/"'   => 'href="https://activities.zornscience.org/?lang=es"',
	);
}

/* -------------------------------------------------------------------------
 * Page map: every published page, keyed by its path ('' is the front page).
 * ---------------------------------------------------------------------- */
function zs_lang_map() {
	static $map = null;
	if ( null !== $map ) {
		return $map;
	}
	$key    = 'zs_lang_map';
	$cached = get_transient( $key );
	if ( is_array( $cached ) ) {
		$map = $cached;
		return $map;
	}
	$map   = array();
	$pages = get_posts(
		array(
			'post_type'              => 'page',
			'post_status'            => 'publish',
			'numberposts'            => -1,
			'orderby'                => 'ID',
			'order'                  => 'ASC',
			'no_found_rows'          => true,
			'update_post_term_cache' => false,
			'update_post_meta_cache' => false,
		)
	);
	$front = (int) get_option( 'page_on_front' );
	foreach ( $pages as $page ) {
		$path = ( $page->ID === $front ) ? '' : trim( (string) get_page_uri( $page ), '/' );
		$map[ $path ] = array(
			'id'     => (int) $page->ID,
			'title'  => (string) $page->post_title,
			'parent' => (int) $page->post_parent,
		);
	}
	set_transient( $key, $map, DAY_IN_SECONDS );
	return $map;
}

/* -------------------------------------------------------------------------
 * Post map: every published blog post (Lab Notes), keyed by its slug.
 * Spanish versions of posts are pages at es/<blog path>/<post slug>/.
 * ---------------------------------------------------------------------- */
function zs_lang_post_map() {
	static $posts = null;
	if ( null !== $posts ) {
		return $posts;
	}
	$key    = 'zs_lang_posts';
	$cached = get_transient( $key );
	if ( is_array( $cached ) ) {
		$posts = $cached;
		return $posts;
	}
	$posts = array();
	$items = get_posts(
		array(
			'post_type'              => 'post',
			'post_status'            => 'publish',
			'numberposts'            => -1,
			'orderby'                => 'ID',
			'order'                  => 'ASC',
			'no_found_rows'          => true,
			'update_post_term_cache' => false,
			'update_post_meta_cache' => false,
		)
	);
	foreach ( $items as $item ) {
		$posts[ (string) $item->post_name ] = array(
			'id'    => (int) $item->ID,
			'path'  => trim( (string) wp_parse_url( get_permalink( $item ), PHP_URL_PATH ), '/' ),
			'title' => (string) $item->post_title,
		);
	}
	set_transient( $key, $posts, DAY_IN_SECONDS );
	return $posts;
}

/* Path of the blog index page (the "posts page"), or lab-notes if none is set. */
/*
 * The two maps above are stored under fixed keys and cleared when a page or post changes. They used to be keyed by
 * wp_cache_get_last_changed( 'posts' ), which without a persistent object cache is new on every request, so every
 * front-end view loaded every page and post and stored two more transients.
 */
function zs_lang_clear_maps() {
	delete_transient( 'zs_lang_map' );
	delete_transient( 'zs_lang_posts' );
}

function zs_lang_clear_maps_for_post( $post_id ) {
	if ( in_array( get_post_type( $post_id ), array( 'page', 'post' ), true ) ) {
		zs_lang_clear_maps();
	}
}
// clean_post_cache runs whenever a post is saved, published, unpublished, trashed, restored or deleted.
add_action( 'clean_post_cache', 'zs_lang_clear_maps_for_post' );
add_action( 'update_option_page_on_front', 'zs_lang_clear_maps', 10, 0 );
add_action( 'update_option_page_for_posts', 'zs_lang_clear_maps', 10, 0 );
add_action( 'update_option_permalink_structure', 'zs_lang_clear_maps', 10, 0 );

function zs_lang_blog_path() {
	$id = (int) get_option( 'page_for_posts' );
	return $id ? trim( (string) get_page_uri( $id ), '/' ) : ZS_LANG_BLOG_PATH;
}

/* -------------------------------------------------------------------------
 * Pure helpers (no WordPress state beyond the map passed in).
 * ---------------------------------------------------------------------- */
function zs_lang_is_es_path( $path ) {
	return ZS_LANG_ES_ROOT === $path || 0 === strpos( $path, ZS_LANG_ES_ROOT . '/' );
}

/**
 * Pages whose Spanish twin has a different slug than the English page, so the
 * path rule cannot pair them. English path => Spanish path.
 */
function zs_lang_twin_overrides() {
	return array(
		'parent-guide' => 'es/padres',
		'teaching/instructional-technology/kami/plans-privacy-troubleshooting' => 'es/teaching/instructional-technology/kami/planes-privacidad-solucion-de-problemas',
	);
}

function zs_lang_twin_path( $path ) {
	$overrides = zs_lang_twin_overrides();
	if ( isset( $overrides[ $path ] ) ) {
		return $overrides[ $path ];
	}
	$flipped = array_flip( $overrides );
	if ( isset( $flipped[ $path ] ) ) {
		return $flipped[ $path ];
	}
	if ( zs_lang_is_es_path( $path ) ) {
		return ltrim( substr( $path, strlen( ZS_LANG_ES_ROOT ) ), '/' );
	}
	return '' === $path ? ZS_LANG_ES_ROOT : ZS_LANG_ES_ROOT . '/' . $path;
}

/**
 * English post path => Spanish page path, for posts whose Spanish page is published.
 *
 * @param array  $map   Page map (path => info).
 * @param array  $posts Post map (slug => info).
 * @param string $blog  Blog index path, for example lab-notes.
 */
function zs_lang_post_twins( $map, $posts, $blog ) {
	$twins = array();
	foreach ( $posts as $slug => $post ) {
		$es = ZS_LANG_ES_ROOT . '/' . $blog . '/' . $slug;
		if ( '' !== $post['path'] && isset( $map[ $es ] ) ) {
			$twins[ $post['path'] ] = $es;
		}
	}
	return $twins;
}

/* For a Spanish page path like es/lab-notes/<slug>, the English post it translates, or null. */
function zs_lang_post_for_es_path( $path, $posts, $blog ) {
	$prefix = ZS_LANG_ES_ROOT . '/' . $blog . '/';
	if ( 0 !== strpos( $path, $prefix ) ) {
		return null;
	}
	$slug = substr( $path, strlen( $prefix ) );
	if ( '' === $slug || false !== strpos( $slug, '/' ) || ! isset( $posts[ $slug ] ) ) {
		return null;
	}
	return $posts[ $slug ];
}

function zs_lang_norm( $text ) {
	$text = html_entity_decode( (string) $text, ENT_QUOTES | ENT_HTML5, 'UTF-8' );
	$text = str_replace( array( "\u{2019}", "\u{2018}", "\u{201C}", "\u{201D}", "\u{00A0}" ), array( "'", "'", '"', '"', ' ' ), $text );
	$text = preg_replace( '/\s+/u', ' ', $text );
	return trim( $text );
}

/**
 * Work out where a link should point on a Spanish page.
 *
 * @param string $href      The link as written.
 * @param array  $map       Page map (path => info).
 * @param string $site_host Host of the site, for example zornscience.org.
 * @param string $home      Home URL with trailing slash.
 * @return array|null [ new_href, from_path, to_path, direction ] or null to leave alone.
 */
function zs_lang_localize_href( $href, $map, $site_host, $home, $post_twins = array() ) {
	$raw = html_entity_decode( $href, ENT_QUOTES | ENT_HTML5, 'UTF-8' );
	if ( '' === $raw || '#' === $raw[0] || preg_match( '#^(mailto|tel|javascript|data):#i', $raw ) || 0 === strpos( $raw, '//' ) ) {
		return null;
	}
	$parts = parse_url( $raw );
	if ( false === $parts ) {
		return null;
	}
	$absolute = isset( $parts['host'] );
	if ( $absolute ) {
		$host = strtolower( preg_replace( '/^www\./i', '', $parts['host'] ) );
		if ( strtolower( preg_replace( '/^www\./i', '', $site_host ) ) !== $host ) {
			return null;
		}
	} elseif ( ! isset( $parts['path'] ) || '/' !== substr( $parts['path'], 0, 1 ) ) {
		return null; // Relative links like "ions/" are left alone.
	}
	$path = trim( isset( $parts['path'] ) ? $parts['path'] : '', '/' );
	if ( preg_match( '#^(wp-content|wp-admin|wp-includes|wp-json|wp-login\.php|feed)(/|$)#', $path ) ) {
		return null;
	}
	$target    = null;
	$direction = null;
	if ( isset( $post_twins[ $path ] ) ) {
		$target    = $post_twins[ $path ];
		$direction = 'es';
	} elseif ( ! array_key_exists( $path, $map ) && ! array_key_exists( zs_lang_twin_path( $path ), $map ) ) {
		return null;
	} elseif ( zs_lang_is_es_path( $path ) ) {
		if ( ! isset( $map[ $path ] ) && isset( $map[ zs_lang_twin_path( $path ) ] ) ) {
			$target    = zs_lang_twin_path( $path );
			$direction = 'fallback';
		}
	} elseif ( isset( $map[ zs_lang_twin_path( $path ) ] ) ) {
		$target    = zs_lang_twin_path( $path );
		$direction = 'es';
	}
	if ( null === $target ) {
		return null;
	}

	$suffix = '' === $target ? '' : $target . '/';
	$new    = $absolute ? $home . $suffix : '/' . $suffix;
	if ( isset( $parts['query'] ) ) {
		$new .= '?' . $parts['query'];
	}
	if ( isset( $parts['fragment'] ) ) {
		$new .= '#' . $parts['fragment'];
	}
	return array( $new, $path, $target, $direction );
}

/* Replace text nodes whose whole text equals $from with $to (already escaped). */
function zs_lang_swap_text_nodes( $html, $from, $to_escaped ) {
	$from_norm = zs_lang_norm( $from );
	if ( '' === $from_norm ) {
		return $html;
	}
	$result = preg_replace_callback(
		'/>([^<]+)</u',
		function ( $m ) use ( $from_norm, $to_escaped ) {
			if ( zs_lang_norm( $m[1] ) !== $from_norm ) {
				return $m[0];
			}
			$lead  = preg_match( '/^\s*/u', $m[1], $a ) ? $a[0] : '';
			$trail = preg_match( '/\s*$/u', $m[1], $b ) ? $b[0] : '';
			return '>' . $lead . $to_escaped . $trail . '<';
		},
		'>' . $html . '<'
	);
	return null === $result ? $html : substr( $result, 1, -1 );
}

/* Rewrite every link in an HTML fragment for a Spanish page. */
function zs_lang_rewrite_links( $html, $map, $site_host, $home, $post_twins = array() ) {
	return preg_replace_callback(
		'#<a\b([^>]*)>(.*?)</a>#is',
		function ( $m ) use ( $map, $site_host, $home, $post_twins ) {
			$attrs = $m[1];
			$inner = $m[2];
			if ( false !== strpos( $attrs, 'zs-lang-toggle' ) ) {
				return $m[0];
			}
			// Opt-out: links marked hreflang="en" (or en-US etc.) or class "zs-no-translate" stay as written.
			if ( preg_match( '/\shreflang\s*=\s*(["\'])en(?:-[A-Za-z]+)?\1/i', $attrs )
				|| preg_match( '/\sclass\s*=\s*(["\'])[^"\']*\bzs-no-translate\b[^"\']*\1/i', $attrs ) ) {
				return $m[0];
			}
			if ( ! preg_match( '/\shref\s*=\s*(["\'])(.*?)\1/is', $attrs, $hm ) ) {
				return $m[0];
			}
			$result = zs_lang_localize_href( $hm[2], $map, $site_host, $home, $post_twins );
			if ( null === $result ) {
				return $m[0];
			}
			list( $new_href, $from, $to, $direction ) = $result;
			$new_attrs = str_replace( $hm[0], ' href=' . $hm[1] . esc_url( $new_href ) . $hm[1], $attrs );
			if ( 'es' === $direction && ZS_LANG_ES_ROOT !== $to && isset( $map[ $from ], $map[ $to ] ) ) {
				$inner = zs_lang_swap_text_nodes( $inner, $map[ $from ]['title'], esc_html( $map[ $to ]['title'] ) );
			}
			return '<a' . $new_attrs . '>' . $inner . '</a>';
		},
		$html
	);
}

/* Translate fixed interface text nodes and attributes. */
function zs_lang_translate_ui( $html ) {
	$strings = array();
	foreach ( zs_lang_ui_strings() as $en => $es ) {
		$strings[ zs_lang_norm( $en ) ] = $es;
	}
	$html = preg_replace_callback(
		'/>([^<]+)</u',
		function ( $m ) use ( $strings ) {
			$key = zs_lang_norm( $m[1] );
			if ( '' === $key || ! isset( $strings[ $key ] ) ) {
				return $m[0];
			}
			$lead  = preg_match( '/^\s*/u', $m[1], $a ) ? $a[0] : '';
			$trail = preg_match( '/\s*$/u', $m[1], $b ) ? $b[0] : '';
			return '>' . $lead . esc_html( $strings[ $key ] ) . $trail . '<';
		},
		$html
	);
	return strtr( $html, zs_lang_attr_strings() );
}

/* Put the Spanish unit name in the "Course · Unit" label above lesson titles. */
function zs_lang_fix_label( $html, $unit_title ) {
	if ( '' === $unit_title ) {
		return $html;
	}
	return preg_replace_callback(
		'#(<p\b[^>]*class="[^"]*\bzs-lesson-label\b[^"]*"[^>]*>)(.*?)(</p>)#is',
		function ( $m ) use ( $unit_title ) {
			$inner = preg_replace( '/(·|&middot;|&#183;)\s*[^<]*$/u', '· ' . esc_html( $unit_title ), $m[2], 1 );
			return $m[1] . $inner . $m[3];
		},
		$html
	);
}

/* Mark the current page in sidebar page lists after links were rewritten. */
function zs_lang_mark_current( $html, $current_url ) {
	$href   = esc_url( $current_url );
	$quoted = preg_quote( $href, '#' );
	$result = preg_replace_callback(
		'#<li\b([^>]*?)class="([^"]*\bwp-block-pages-list__item\b[^"]*)"([^>]*)>(\s*)<a\b([^>]*?)\s?href="' . $quoted . '"([^>]*)>#i',
		function ( $m ) use ( $href ) {
			$class = false === strpos( $m[2], 'current-menu-item' ) ? $m[2] . ' current-menu-item' : $m[2];
			$attrs = preg_replace( '/\saria-current="[^"]*"/', '', $m[5] . ' ' . $m[6] );
			return '<li' . $m[1] . 'class="' . $class . '"' . $m[3] . '>' . $m[4] . '<a' . rtrim( $attrs ) . ' href="' . $href . '" aria-current="page">';
		},
		$html
	);
	return null === $result ? $html : $result;
}

/**
 * Process a whole Spanish page. Scripts, styles and textareas are never touched.
 * Fixed interface text is translated only outside the page content.
 */
function zs_lang_process_page( $html, $args ) {
	$map       = $args['map'];
	$site_host = $args['site_host'];
	$home      = $args['home'];

	// Split off the page content so interface translations never touch it.
	$start = strpos( $html, ZS_LANG_CONTENT_START );
	$end   = strrpos( $html, ZS_LANG_CONTENT_END );
	if ( false !== $start && false !== $end && $end > $start ) {
		$chunks = array(
			array( substr( $html, 0, $start ), true ),
			array( substr( $html, $start, $end - $start ), false ),
			array( substr( $html, $end ), true ),
		);
	} else {
		$chunks = array( array( $html, true ) );
	}

	$out = '';
	foreach ( $chunks as $chunk ) {
		list( $text, $is_chrome ) = $chunk;
		$out .= zs_lang_process_safe_segments(
			$text,
			function ( $segment ) use ( $is_chrome, $map, $site_host, $home, $args ) {
				$segment = zs_lang_rewrite_links( $segment, $map, $site_host, $home, isset( $args['post_twins'] ) ? $args['post_twins'] : array() );
				if ( $is_chrome ) {
					$segment = zs_lang_fix_label( $segment, $args['unit_title'] );
					$segment = zs_lang_translate_ui( $segment );
					$segment = zs_lang_mark_current( $segment, $args['current_url'] );
				}
				return $segment;
			}
		);
	}
	return str_replace( array( ZS_LANG_CONTENT_START, ZS_LANG_CONTENT_END ), '', $out );
}

/* Run $fn on everything except <script>, <style>, <textarea> and comments. */
function zs_lang_process_safe_segments( $html, $fn ) {
	$pattern = '#<(script|style|textarea)\b[^>]*>.*?</\1\s*>|<!--.*?-->#is';
	if ( ! preg_match_all( $pattern, $html, $found, PREG_OFFSET_CAPTURE ) ) {
		return $fn( $html );
	}
	$out = '';
	$pos = 0;
	foreach ( $found[0] as $match ) {
		list( $protected, $offset ) = $match;
		$out .= $fn( substr( $html, $pos, $offset - $pos ) ) . $protected;
		$pos  = $offset + strlen( $protected );
	}
	return $out . $fn( substr( $html, $pos ) );
}

/* -------------------------------------------------------------------------
 * Current page context.
 * ---------------------------------------------------------------------- */
function zs_lang_current_path() {
	static $path = false;
	if ( false !== $path ) {
		return $path;
	}
	$path = null;
	if ( is_front_page() && get_option( 'page_on_front' ) ) {
		$path = '';
	} elseif ( is_home() && get_option( 'page_for_posts' ) ) {
		$path = trim( (string) get_page_uri( (int) get_option( 'page_for_posts' ) ), '/' );
	} elseif ( is_page() ) {
		$path = trim( (string) get_page_uri( get_queried_object_id() ), '/' );
	}
	return $path;
}

/**
 * The English and Spanish URLs of what is being viewed.
 * Returns null when this kind of view has no language pairing, otherwise
 * array( 'en' => url|null, 'es' => url|null, 'is_es' => bool ).
 */
function zs_lang_pair() {
	$path = zs_lang_current_path();
	if ( null !== $path ) {
		$map  = zs_lang_map();
		$twin = zs_lang_twin_path( $path );
		if ( zs_lang_is_es_path( $path ) ) {
			$en = isset( $map[ $twin ] ) ? zs_lang_url( $twin ) : null;
			if ( null === $en ) {
				$post = zs_lang_post_for_es_path( $path, zs_lang_post_map(), zs_lang_blog_path() );
				$en   = $post ? zs_lang_url( $post['path'] ) : null;
			}
			return array( 'en' => $en, 'es' => zs_lang_url( $path ), 'is_es' => true );
		}
		return array( 'en' => zs_lang_url( $path ), 'es' => isset( $map[ $twin ] ) ? zs_lang_url( $twin ) : null, 'is_es' => false );
	}
	if ( is_singular( 'post' ) ) {
		$post = get_queried_object();
		if ( ! $post || empty( $post->post_name ) ) {
			return null;
		}
		$es = ZS_LANG_ES_ROOT . '/' . zs_lang_blog_path() . '/' . $post->post_name;
		$map = zs_lang_map();
		return array(
			'en'    => (string) get_permalink( $post ),
			'es'    => isset( $map[ $es ] ) ? zs_lang_url( $es ) : null,
			'is_es' => false,
		);
	}
	return null;
}

function zs_lang_is_spanish_page() {
	$path = zs_lang_current_path();
	return null !== $path && zs_lang_is_es_path( $path );
}

function zs_lang_url( $path ) {
	return home_url( '/' . ( '' === $path ? '' : $path . '/' ) );
}

/* -------------------------------------------------------------------------
 * Hooks.
 * ---------------------------------------------------------------------- */
add_filter(
	'language_attributes',
	function ( $output ) {
		if ( is_admin() || ! zs_lang_is_spanish_page() ) {
			return $output;
		}
		if ( preg_match( '/lang="[^"]*"/', $output ) ) {
			return preg_replace( '/lang="[^"]*"/', 'lang="es-MX"', $output );
		}
		return trim( $output . ' lang="es-MX"' );
	},
	20
);

add_filter(
	'body_class',
	function ( $classes ) {
		if ( zs_lang_is_spanish_page() ) {
			$classes[] = 'zs-lang-es';
		}
		return $classes;
	}
);

add_action(
	'wp_head',
	function () {
		$pair = zs_lang_pair();
		if ( $pair && $pair['en'] && $pair['es'] ) {
			// Regional and general codes both point at the same page, so Spanish
			// speakers in the US (es-US) and elsewhere are matched, not just Mexico.
			foreach ( array( 'en-US' => 'en', 'en' => 'en', 'es-MX' => 'es', 'es' => 'es', 'x-default' => 'en' ) as $code => $lang ) {
				printf( "<link rel=\"alternate\" hreflang=\"%s\" href=\"%s\" />\n", $code, esc_url( $pair[ $lang ] ) );
			}
		}
		?>
<style id="zs-lang-style">
.zs-sr{position:absolute!important;width:1px!important;height:1px!important;padding:0!important;margin:-1px!important;overflow:hidden!important;clip:rect(0,0,0,0)!important;white-space:nowrap!important;border:0!important}
.zs-lang-toggle{display:inline-flex;align-items:center;gap:7px;padding:6px 12px;border-radius:999px;border:1px solid rgba(255,255,255,.4);color:#fff!important;text-decoration:none!important;font-size:15px;font-weight:600;line-height:1;white-space:nowrap;transition:background-color .18s ease}
.zs-lang-toggle:hover,.zs-lang-toggle:focus-visible{background:rgba(255,255,255,.14)}
.zs-lang-toggle svg{flex:none;width:21px;height:14px;border-radius:2px;box-shadow:0 0 0 1px rgba(255,255,255,.35)}
.zs-lang-toggle .zs-lang-short{display:none}
@media (max-width:781px){.zs-lang-toggle{padding:6px 9px;font-size:14px}.zs-lang-toggle .zs-lang-long{display:none}.zs-lang-toggle .zs-lang-short{display:inline}}
.zs-lang-switch{list-style:none}
.zs-mobile-menu .wp-block-navigation__container>.zs-lang-switch{order:98;margin-top:18px;border-bottom:0!important;animation:none!important}
.zs-lang-switch>div{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px;padding:4px;border-radius:999px;background:rgba(255,255,255,.1)}
.zs-lang-toggle-opt{display:flex;align-items:center;justify-content:center;gap:8px;min-height:44px;border-radius:999px;color:#fff!important;text-decoration:none!important;font-size:15px;font-weight:600;line-height:1;transition:background-color .15s ease}
.zs-lang-toggle-opt svg{flex:none;width:21px;height:14px;border-radius:2px;box-shadow:0 0 0 1px rgba(255,255,255,.35)}
.zs-lang-toggle-opt:hover,.zs-lang-toggle-opt:focus-visible{background:rgba(255,255,255,.18)}
.zs-lang-toggle-opt.is-current{background:#fff;color:#0b2a5b!important}
.zs-lang-toggle-opt.is-current svg{box-shadow:0 0 0 1px rgba(11,42,91,.25)}
</style>
		<?php
	},
	5
);

/* -------------------------------------------------------------------------
 * Links that open a new tab say so to screen readers (WCAG 3.2.5 advice).
 * A hidden note is added inside the link; a link named by aria-label gets
 * the note added to its label instead. aria-labelledby links are left alone.
 * ---------------------------------------------------------------------- */
function zs_lang_new_tab_note( $is_es ) {
	return $is_es ? ' (se abre en una pestaña nueva)' : ' (opens in a new tab)';
}

function zs_lang_mark_new_tab( $html, $is_es ) {
	if ( false === stripos( $html, '_blank' ) ) {
		return $html;
	}
	$note = zs_lang_new_tab_note( $is_es );
	// Scripts, styles, textareas and comments are never touched.
	return zs_lang_process_safe_segments(
		$html,
		function ( $segment ) use ( $note ) {
			return zs_lang_mark_new_tab_segment( $segment, $note );
		}
	);
}

function zs_lang_mark_new_tab_segment( $html, $note ) {
	$result = preg_replace_callback(
		'#<a\b([^>]*)>(.*?)</a>#is',
		function ( $m ) use ( $note ) {
			$attrs = $m[1];
			$inner = $m[2];
			if ( ! preg_match( '/\btarget\s*=\s*["\']?_blank\b/i', $attrs ) ) {
				return $m[0];
			}
			if ( preg_match( '/new tab|new window|pesta(ñ|&ntilde;)a nueva|nueva pesta(ñ|&ntilde;)a|ventana nueva|nueva ventana/iu', $attrs . ' ' . $inner ) ) {
				return $m[0];
			}
			if ( preg_match( '/\baria-labelledby\s*=/i', $attrs ) ) {
				return $m[0];
			}
			if ( preg_match( '/\baria-label\s*=\s*(["\'])(.*?)\1/is', $attrs, $label ) ) {
				$attrs = str_replace( $label[0], 'aria-label=' . $label[1] . $label[2] . esc_html( $note ) . $label[1], $attrs );
				return '<a' . $attrs . '>' . $inner . '</a>';
			}
			return '<a' . $attrs . '>' . $inner . '<span class="zs-sr">' . esc_html( $note ) . '</span></a>';
		},
		$html
	);
	return null === $result ? $html : $result;
}

/* -------------------------------------------------------------------------
 * Search in the reader's language. Search boxes on Spanish pages send
 * zs_lang=es; that search returns only Spanish pages, and every other search
 * leaves the Spanish pages out.
 * ---------------------------------------------------------------------- */
function zs_lang_search_param_is_es() {
	return isset( $_GET['zs_lang'] ) && 'es' === $_GET['zs_lang']; // phpcs:ignore WordPress.Security.NonceVerification.Recommended
}

/* Language of the search boxes on this view. Call only after the main query ran. */
function zs_lang_search_lang() {
	return ( zs_lang_search_param_is_es() || zs_lang_is_spanish_page() ) ? 'es' : 'en';
}

function zs_lang_search_form_es( $html ) {
	if ( false !== strpos( $html, 'name="zs_lang"' ) ) {
		return $html;
	}
	$close = strripos( $html, '</form>' );
	if ( false === $close ) {
		return $html;
	}
	return substr( $html, 0, $close ) . '<input type="hidden" name="zs_lang" value="es" />' . substr( $html, $close );
}

/* IDs of every published Spanish page (paths under es/). */
function zs_lang_es_page_ids( $map ) {
	$ids = array();
	foreach ( $map as $path => $info ) {
		if ( zs_lang_is_es_path( (string) $path ) ) {
			$ids[] = (int) $info['id'];
		}
	}
	return $ids;
}

add_action(
	'pre_get_posts',
	function ( $query ) {
		if ( is_admin() || ! $query->is_main_query() || ! $query->is_search() ) {
			return;
		}
		$ids = zs_lang_es_page_ids( zs_lang_map() );
		if ( empty( $ids ) ) {
			return;
		}
		// Only the request parameter here: page conditionals are not ready yet,
		// and zs_lang_current_path() would cache a wrong answer.
		if ( zs_lang_search_param_is_es() ) {
			$query->set( 'post__in', $ids );
			return;
		}
		$query->set( 'post__not_in', array_merge( array_filter( array_map( 'intval', (array) $query->get( 'post__not_in' ) ) ), $ids ) );
	}
);

function zs_lang_flag_svg( $lang ) {
	if ( 'es' === $lang ) {
		return '<svg viewBox="0 0 21 14" aria-hidden="true" focusable="false"><rect width="7" height="14" fill="#006847"/><rect x="7" width="7" height="14" fill="#fff"/><rect x="14" width="7" height="14" fill="#ce1126"/><circle cx="10.5" cy="7" r="1.9" fill="#8c5a2b"/></svg>';
	}
	$stripes = '';
	for ( $i = 0; $i < 7; $i++ ) {
		$stripes .= '<rect y="' . ( $i * 2 ) . '" width="21" height="1.08" fill="#b22234"/>';
	}
	return '<svg viewBox="0 0 21 14" aria-hidden="true" focusable="false"><rect width="21" height="14" fill="#fff"/>' . $stripes . '<rect width="9" height="7.5" fill="#3c3b6e"/></svg>';
}

function zs_lang_toggle_html() {
	$pair = zs_lang_pair();
	if ( null === $pair ) {
		return '';
	}
	if ( $pair['is_es'] ) {
		$href = $pair['en'] ? $pair['en'] : home_url( '/' );
		return sprintf(
			'<a class="zs-lang-toggle" href="%s" hreflang="en-US" lang="en">%s<span class="zs-lang-long">English</span><span class="zs-lang-short">EN</span><span class="zs-sr"> (view this page in English)</span></a>',
			esc_url( $href ),
			zs_lang_flag_svg( 'en' )
		);
	}
	if ( ! $pair['es'] ) {
		return '';
	}
	return sprintf(
		'<a class="zs-lang-toggle" href="%s" hreflang="es-MX" lang="es">%s<span class="zs-lang-long">Español</span><span class="zs-lang-short">ES</span><span class="zs-sr"> (ver esta página en español)</span></a>',
		esc_url( $pair['es'] ),
		zs_lang_flag_svg( 'es' )
	);
}

/**
 * English/Español switch for inside the phone menu. Both options are always
 * shown; the current language is highlighted. Returns '' on an English page
 * whose Spanish twin is not published yet, same as the header toggle.
 */
function zs_lang_switch_html() {
	$pair = zs_lang_pair();
	if ( null === $pair || ( ! $pair['is_es'] && ! $pair['es'] ) ) {
		return '';
	}
	$is_es   = $pair['is_es'];
	$en_href = $pair['en'] ? $pair['en'] : home_url( '/' );
	$es_href = $pair['es'];
	$option = function ( $lang, $hreflang, $href, $label, $current ) {
		return sprintf(
			'<a class="zs-lang-toggle-opt%s" href="%s" hreflang="%s" lang="%s"%s>%s<span>%s</span></a>',
			$current ? ' is-current' : '',
			esc_url( $href ),
			$hreflang,
			$lang,
			$current ? ' aria-current="true"' : '',
			zs_lang_flag_svg( $lang ),
			$label
		);
	};
	return '<li class="wp-block-navigation-item zs-lang-switch"><div role="group" aria-label="' . ( $is_es ? 'Idioma' : 'Language' ) . '">'
		. $option( 'en', 'en-US', $en_href, 'English', ! $is_es )
		. $option( 'es', 'es-MX', $es_href, 'Español', $is_es )
		. '</div></li>';
}

add_filter(
	'render_block',
	function ( $content, $block ) {
		if ( is_admin() || empty( $block['blockName'] ) ) {
			return $content;
		}
		if ( 'core/navigation' === $block['blockName'] && ! empty( $block['attrs']['className'] ) && false !== strpos( $block['attrs']['className'], 'zs-mobile-menu' ) ) {
			$switch = zs_lang_switch_html();
			$close  = strrpos( $content, '</ul>' );
			if ( '' === $switch || false === $close ) {
				return $content;
			}
			return substr( $content, 0, $close ) . $switch . substr( $content, $close );
		}
		if ( 'core/group' === $block['blockName'] && ! empty( $block['attrs']['className'] ) && false !== strpos( $block['attrs']['className'], 'zs-header-tools' ) ) {
			$toggle = zs_lang_toggle_html();
			if ( '' === $toggle ) {
				return $content;
			}
			$nav = strrpos( $content, '<nav' );
			if ( false !== $nav && false !== strpos( substr( $content, $nav, 400 ), 'zs-mobile-menu' ) ) {
				return substr( $content, 0, $nav ) . $toggle . substr( $content, $nav );
			}
			$close = strrpos( $content, '</div>' );
			return false === $close ? $content . $toggle : substr( $content, 0, $close ) . $toggle . substr( $content, $close );
		}
		if ( 'core/post-content' === $block['blockName'] ) {
			$is_es   = zs_lang_is_spanish_page();
			$content = zs_lang_mark_new_tab( $content, $is_es );
			return $is_es ? ZS_LANG_CONTENT_START . $content . ZS_LANG_CONTENT_END : $content;
		}
		if ( 'core/search' === $block['blockName'] && zs_lang_search_lang() === 'es' ) {
			return zs_lang_search_form_es( $content );
		}
		return $content;
	},
	10,
	2
);

add_action(
	'template_redirect',
	function () {
		if ( is_admin() || is_feed() || is_preview() || wp_doing_ajax() || ( defined( 'REST_REQUEST' ) && REST_REQUEST ) ) {
			return;
		}
		if ( ! zs_lang_is_spanish_page() ) {
			return;
		}
		$path       = zs_lang_current_path();
		$map        = zs_lang_map();
		$unit_title = '';
		$current_id = get_queried_object_id();
		$parent_id  = (int) wp_get_post_parent_id( $current_id );
		if ( $parent_id ) {
			$unit_title = (string) get_post_field( 'post_title', $parent_id );
		}
		$args = array(
			'map'         => $map,
			'site_host'   => (string) wp_parse_url( home_url(), PHP_URL_HOST ),
			'home'        => trailingslashit( home_url() ),
			'current_url' => zs_lang_url( $path ),
			'unit_title'  => $unit_title,
			'post_twins'  => zs_lang_post_twins( $map, zs_lang_post_map(), zs_lang_blog_path() ),
		);
		ob_start(
			function ( $html ) use ( $args ) {
				if ( '' === $html || false === stripos( $html, '<html' ) ) {
					return $html;
				}
				try {
					$processed = zs_lang_process_page( $html, $args );
					return is_string( $processed ) && '' !== $processed ? $processed : $html;
				} catch ( \Throwable $e ) {
					return str_replace( array( ZS_LANG_CONTENT_START, ZS_LANG_CONTENT_END ), '', $html );
				}
			}
		);
	},
	99
);

/* Open Graph locale for shared links (Jetpack). */
add_filter(
	'jetpack_open_graph_tags',
	function ( $tags ) {
		if ( zs_lang_is_spanish_page() ) {
			$tags['og:locale']           = 'es_MX';
			$tags['og:locale:alternate'] = 'en_US';
		}
		return $tags;
	}
);
