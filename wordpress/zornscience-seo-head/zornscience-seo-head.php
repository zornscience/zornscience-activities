<?php
/**
 * Plugin Name: ZornScience SEO Head
 * Description: Adds VideoObject structured data for YouTube lesson videos, the site-wide Organization and WebSite structured data on the home page, a WebPage node on the Spanish home page, and en, es, and x-default hreflang links as a fallback when the ZornScience Language plugin is not active.
 * Version: 1.1.1
 * Author: ZornScience
 * Requires PHP: 7.4
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * YouTube video titles, keyed by video ID (from YouTube oEmbed).
 * Videos not listed here fall back to the page title.
 */
function zs_seo_video_titles() {
	return array(
		'IKf-PcKM2Eg' => 'Acid Base Reactions',
		'C1bQxfHiVw0' => 'AP Chemistry 2.3: Structure of Ionic Solids',
		'Y6P9cTXPETc' => 'AP Chemistry 2.6: Resonance and Formal Charge',
		'7tjnZlumBiU' => 'AP Chemistry 3.10: Solubility | Like Dissolves Like & Intermolecular Forces',
		'YnTSX2s9LdI' => 'AP Chemistry 3.12: Properties of Photons | Wavelength, Frequency & Energy',
		'MCxJWlK5KpY' => 'AP Chemistry 3.13: Beer-Lambert Law | Absorbance, Concentration & Calibration Curves',
		'G5VXT6h_EEo' => 'AP Chemistry 3.2: Properties of Solids | Ionic, Molecular, Metallic & Network Covalent',
		'ukdjCfA3Qqc' => 'AP Chemistry 3.3: Solids, Liquids, and Gases | Particle Models & Properties',
		'GVIvXAIfOIM' => 'AP Chemistry 3.4: Ideal Gas Law | PV = nRT, Gas Laws & Partial Pressure',
		'1jtIRHXyZL4' => 'AP Chemistry 3.5: Kinetic Molecular Theory | Particle Motion, Kinetic Energy & Maxwell-Boltzmann',
		'OXy6lVTfZ6w' => 'AP Chemistry 3.7: Solutions and Mixtures | Molarity, Ions & Dilution',
		'2EONLenaJW4' => 'AP Chemistry 3.9: Separation of Solutions and Mixtures | Chromatography & Distillation',
		'O9YIbVbDm2o' => 'AP Chemistry: Atomic Structure and Electron Configuration',
		'8pInCPLqfGQ' => 'AP Chemistry: Composition of Mixtures',
		'-nsUqBz50_A' => 'AP Chemistry: Elemental Composition of Pure Substances',
		'wbIyJ-yiLT8' => 'AP Chemistry: Mass Spectroscopy',
		'FwjyogZ0QPA' => 'AP Chemistry: Moles and Molar Mass',
		'Nbm35KNGtNM' => 'AP Chemistry: Photoelectron Spectroscopy',
		'0S8ZM3e79Hw' => 'AP: Periodic Trends',
		'K-C5m5PqOvI' => 'AP: Valence Electrons and Ionic Compounds',
		'743bgY9f3hY' => 'Atomic Structure - Models of the Atom',
		'VFczR2ssl0k' => 'Average Atomic Mass',
		'WBqjEiMh3Oo' => 'Balancing Redox in Acidic Solutions',
		'zzK_szNZWG0' => 'Basics of Atomic Structure',
		'dcgmfm3pxfA' => 'Bond Polarity',
		'W7hP8QXMpCQ' => 'Calculating Reaction Rate',
		'nuZBXljkEMs' => 'Calorimetry',
		'WQv-mFXVskE' => 'Classifying and Balancing Single, Double Replacement, Synthesis & Decomposition',
		'SwvuTz5M-KA' => 'Covalent Names & Formulas',
		'PbqQtgb8q5c' => 'Deviation from Ideal Gas Law',
		'7QgxbRgLEAM' => 'Dilutions',
		'CYZEAyPdz8M' => 'Double-Replacement Reactions',
		'xLeEsLVDvFk' => 'Drawing Heating and Cooling Curves',
		'JTFtxP8IpN0' => 'Empirical & Molecular Formulas',
		'KCzdkZAL_7A' => 'Flame Test Lab',
		'gHVrnRiPlVY' => 'Gravimetric Analysis',
		'jFTX_cCCKTo' => 'Hess\'s Law',
		'KCu9t1n930I' => 'Identifying Redox Reactions',
		'6gc7s6TV5Vs' => 'Intermolecular Forces',
		'B94c2HQ-0uY' => 'Interpreting Heating/Cooling Curves',
		'YhzQwC-8v-s' => 'Intramolecular Forces and Potential Energy',
		'b6KxyQgl6WE' => 'Intro to Redox Reactions',
		'1kB3YJ9v_ns' => 'Introduction to Molarity',
		'9ZQWJDtwqXE' => 'Ionic Compounds - Naming Acids',
		'95Z3Qg5Q5MY' => 'Ions',
		'VafP92xT278' => 'Kinetics - Equilibrium and Keq',
		'Y32Jpp5bmoA' => 'Le Chatelier\'s Principle',
		'elTDqymG9mM' => 'Lewis Structures of Covalent Compounds',
		'DQNCbkTBEmU' => 'Lewis Structures of Ionic Compounds | Electron Transfer & Writing Ionic Formulas',
		'LrmiUXZGrXg' => 'Limiting and Excess Reactants',
		'6IiF5Vfkd2Q' => 'Metals, Nonmetals & Metalloids',
		'jTz5WHAFl4g' => 'Mole Ratios',
		'7m0qwkrj4D8' => 'Net Ionic Equations (Double Replacement)',
		'LVvj4Qs9jKY' => 'Noble Gas Notation',
		'dvkfTAN80JY' => 'Orbital Filling Diagrams',
		'r5XCma_YxC4' => 'Overall Polarity',
		'cCmqXcEG-Ts' => 'Percent Composition',
		'7UCd8sdDHPs' => 'Potential Energy Diagrams',
		'RWWqDUBzPuM' => 'Predicting Ionic Charges | Valence Electrons, Octet Rule & Periodic Table',
		'ooWO3qKQUoI' => 'Properties Due to IMF',
		'jzA50Ywltgg' => 'Properties of Ionic Compounds',
		'sAzZ5M1laPM' => 'RICE Tables',
		'nM0-KR22Ur0' => 'Shorthand Notation (Electron Configuration)',
		'CqiSFwIJSK8' => 'Single-Replacement Reactions',
		'xSlssr_1rrw' => 'Solubility Curves',
		'nTv8kIVdyR8' => 'Solubility Rules and Word Problems',
		'sXanOEEsRXw' => 'Solution Stoichiometry',
		'_DtlkI60cGM' => 'Specific Heat',
		'Syj1cK9AU8M' => 'Structure of Metals and Alloys',
		'plUzCf8L7g0' => 'Thermochemistry - Heat of Formation',
		'gTmqd2l6hIA' => 'Three Step Conversions',
		'SdGmXn8MIBM' => 'Titrations',
		'5XhN_jstsxw' => 'Two-Step Conversions',
		'vpRbA9SeRUQ' => 'Types of Chemical Bonds',
		'QXXyjVk4Fn8' => 'Types of Intermolecular Forces',
		'qCGGdTYZ2GU' => 'U3.A1: Naming Binary Ionic Compounds',
		'-LvsE1rFMqo' => 'U3.A1: Naming Ternary Ionic Compounds',
		'UBIMJ45uPWg' => 'U3.A1: Naming with Transition Metals',
		'HnrmIUvMviM' => 'VSEPR and Hybridization | AP Chemistry Topic 2.7',
	);
}

/**
 * Optional real upload dates (ISO 8601, e.g. '2026-09-14'), keyed by video ID.
 * Google expects uploadDate. When a video is not listed, the page's publish
 * date is used, which is the date the video was added to the lesson.
 */
function zs_seo_video_upload_dates() {
	return apply_filters( 'zs_seo_video_upload_dates', array() );
}

/**
 * Real details of a video, keyed by video ID. Each entry may hold:
 *   'description' => the video's own YouTube description (plain text),
 *   'uploadDate'  => the YouTube upload date (ISO 8601, e.g. '2026-09-14'),
 *   'duration'    => the length as an ISO 8601 duration (e.g. 'PT7M42S').
 * Any field left out falls back as before: the page's description, the
 * upload date from zs_seo_video_upload_dates() or the page's publish date,
 * and no duration. Add entries here or with the zs_seo_video_details filter.
 */
function zs_seo_video_details() {
	$details = array();
	return apply_filters( 'zs_seo_video_details', $details );
}

/**
 * Pages in an SEO title or description test get no new markup while the test
 * runs (change one thing per page at a time). Matched on the last part of the
 * page path, so the Spanish twins are skipped too. These are the same slugs
 * the ZornScience Learning Resource plugin skips.
 */
function zs_seo_skip_slugs() {
	return apply_filters(
		'zs_seo_skip_slugs',
		array(
			'net-force',
			'friction-and-thermal-energy',
			'models-of-the-atom',
		)
	);
}

function zs_seo_is_skipped_path( $path ) {
	$last = basename( rtrim( (string) $path, '/' ) );
	return in_array( $last, zs_seo_skip_slugs(), true );
}

/**
 * Find every YouTube video ID in a block of post content, in order, without repeats.
 */
function zs_seo_find_youtube_ids( $content ) {
	$pattern = '~(?:youtube\.com/watch\?v=|youtube\.com/embed/|youtube-nocookie\.com/embed/|youtu\.be/)([A-Za-z0-9_-]{11})~';
	if ( ! preg_match_all( $pattern, (string) $content, $m ) ) {
		return array();
	}
	return array_values( array_unique( $m[1] ) );
}

/**
 * Path of the current page relative to the site root, with leading and trailing slashes.
 */
function zs_seo_relative_path( $url ) {
	$home = trailingslashit( home_url() );
	if ( 0 !== strpos( $url, $home ) ) {
		return null;
	}
	return '/' . ltrim( substr( $url, strlen( $home ) ), '/' );
}

function zs_seo_is_spanish_path( $path ) {
	return ( '/es/' === $path || 0 === strpos( $path, '/es/' ) );
}

/**
 * Output VideoObject JSON-LD on single pages and posts that embed YouTube videos.
 */
function zs_seo_output_video_schema() {
	if ( ! is_singular() ) {
		return;
	}
	$post = get_queried_object();
	if ( ! $post instanceof WP_Post || 'publish' !== $post->post_status ) {
		return;
	}

	$ids = zs_seo_find_youtube_ids( $post->post_content );
	if ( empty( $ids ) ) {
		return;
	}

	$titles     = zs_seo_video_titles();
	$dates      = zs_seo_video_upload_dates();
	$details    = zs_seo_video_details();
	$page_url   = get_permalink( $post );
	$path       = zs_seo_relative_path( $page_url );
	if ( $path && zs_seo_is_skipped_path( $path ) ) {
		return;
	}
	$lang       = ( $path && zs_seo_is_spanish_path( $path ) ) ? 'es' : 'en';
	$page_title = wp_strip_all_tags( get_the_title( $post ) );

	$description = get_post_meta( $post->ID, 'advanced_seo_description', true );
	if ( '' === trim( (string) $description ) ) {
		$description = has_excerpt( $post ) ? get_the_excerpt( $post ) : $page_title;
	}
	$description = wp_strip_all_tags( html_entity_decode( $description, ENT_QUOTES, 'UTF-8' ) );

	$fallback_date = get_post_time( 'c', true, $post );

	$videos = array();
	foreach ( $ids as $id ) {
		$info       = isset( $details[ $id ] ) && is_array( $details[ $id ] ) ? $details[ $id ] : array();
		$video_desc = ( isset( $info['description'] ) && '' !== trim( (string) $info['description'] ) ) ? trim( (string) $info['description'] ) : $description;
		if ( ! empty( $info['uploadDate'] ) ) {
			$upload = $info['uploadDate'];
		} elseif ( isset( $dates[ $id ] ) ) {
			$upload = $dates[ $id ];
		} else {
			$upload = $fallback_date;
		}
		$videos[] = array(
			'@type'        => 'VideoObject',
			'@id'          => $page_url . '#video-' . $id,
			'name'         => isset( $titles[ $id ] ) ? $titles[ $id ] : $page_title,
			'description'  => $video_desc,
			'thumbnailUrl' => 'https://i.ytimg.com/vi/' . $id . '/hqdefault.jpg',
			'uploadDate'   => $upload,
			'embedUrl'     => 'https://www.youtube.com/embed/' . $id,
			'url'          => 'https://www.youtube.com/watch?v=' . $id,
			'inLanguage'   => $lang,
			'isFamilyFriendly' => true,
			'publisher'    => array(
				'@type' => 'Organization',
				'name'  => 'ZornScience',
				'url'   => home_url( '/' ),
			),
		);
		if ( ! empty( $info['duration'] ) ) {
			$videos[ count( $videos ) - 1 ]['duration'] = $info['duration'];
		}
	}

	$data = ( 1 === count( $videos ) )
		? array_merge( array( '@context' => 'https://schema.org' ), $videos[0] )
		: array( '@context' => 'https://schema.org', '@graph' => $videos );

	$json = wp_json_encode( $data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP );
	if ( $json ) {
		echo "\n<script type=\"application/ld+json\" class=\"zs-video-schema\">" . $json . "</script>\n";
	}
}
add_action( 'wp_head', 'zs_seo_output_video_schema', 20 );

/* -------------------------------------------------------------------------
 * Site-wide Organization and WebSite structured data (home page), and a
 * WebPage node on the Spanish home page.
 * ---------------------------------------------------------------------- */
function zs_seo_organization_id() {
	return 'https://zornscience.org/#organization';
}

function zs_seo_website_id() {
	return 'https://zornscience.org/#website';
}

function zs_seo_person_id() {
	return 'https://zornscience.org/about/#nick-zorn';
}

/**
 * The profiles that belong to the Organization (sameAs).
 */
function zs_seo_same_as() {
	return apply_filters(
		'zs_seo_same_as',
		array(
			'https://www.instagram.com/zornscience',
			'https://www.youtube.com/@ZornScience',
			'https://www.facebook.com/profile.php?id=61596944203703',
			'https://github.com/zornscience',
		)
	);
}

function zs_seo_site_graph() {
	$org = array(
		'@type'       => 'Organization',
		'@id'         => zs_seo_organization_id(),
		'name'        => 'ZornScience',
		'url'         => home_url( '/' ),
		'description' => 'Free chemistry, AP Chemistry, physics, and biology lessons, practice worksheets, and video screencasts from high school science teacher Nick Zorn. Also covers teaching strategies, instructional technology, and lab notes.',
		'logo'        => array(
			'@type'  => 'ImageObject',
			'url'    => 'https://i0.wp.com/zornscience.org/wp-content/uploads/2026/11/zornscience-logo-540.webp?fit=540%2C109&ssl=1',
			'width'  => 540,
			'height' => 109,
		),
		'founder'     => array(
			'@type' => 'Person',
			'@id'   => zs_seo_person_id(),
			'name'  => 'Nick Zorn',
			'url'   => 'https://zornscience.org/about/',
		),
		'sameAs'      => array_values( zs_seo_same_as() ),
	);

	// The tagline comes from Settings, General, so editing it there updates this.
	$website = array(
		'@type'           => 'WebSite',
		'@id'             => zs_seo_website_id(),
		'name'            => 'ZornScience',
		'url'             => home_url( '/' ),
		'potentialAction' => array(
			'@type'       => 'SearchAction',
			'target'      => array(
				'@type'       => 'EntryPoint',
				'urlTemplate' => home_url( '/' ) . '?s={search_term_string}',
			),
			'query-input' => 'required name=search_term_string',
		),
		'description'     => wp_strip_all_tags( (string) get_bloginfo( 'description' ) ),
		'inLanguage'      => 'en-US',
		'publisher'       => array( '@id' => zs_seo_organization_id() ),
	);

	return apply_filters(
		'zs_seo_site_graph',
		array(
			'@context' => 'https://schema.org',
			'@graph'   => array( $org, $website ),
		)
	);
}

function zs_seo_output_site_graph() {
	if ( ! is_front_page() ) {
		return;
	}
	$json = wp_json_encode( zs_seo_site_graph(), JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP );
	if ( $json ) {
		echo "\n<script type=\"application/ld+json\" class=\"zs-site-schema\">" . $json . "</script>\n";
	}
}
add_action( 'wp_head', 'zs_seo_output_site_graph', 20 );

/**
 * Another part of the site (not one of the ZornScience plugins) prints an
 * Organization and WebSite block on the home page as a bare
 * <script type="application/ld+json"> tag. This removes that block from the
 * home page output so the one above is the only one. Only a bare tag whose
 * JSON holds the #organization node is removed; anything else, including
 * this plugin's own tags (which carry a class), is left alone. If the block
 * is not found nothing changes, and both blocks use the same @id values, so
 * search engines merge them. Turn the removal off with
 * add_filter( 'zs_seo_replace_site_graph', '__return_false' ).
 */
function zs_seo_strip_foreign_site_graph( $html ) {
	return preg_replace_callback(
		'~<script type="application/ld\+json">(.*?)</script>~s',
		function ( $m ) {
			$data = json_decode( $m[1], true );
			if ( ! is_array( $data ) || empty( $data['@graph'] ) || ! is_array( $data['@graph'] ) ) {
				return $m[0];
			}
			foreach ( $data['@graph'] as $node ) {
				if ( is_array( $node ) && isset( $node['@id'] ) && zs_seo_organization_id() === $node['@id'] ) {
					return '';
				}
			}
			return $m[0];
		},
		$html
	);
}

function zs_seo_start_site_graph_buffer() {
	if ( ! is_front_page() || is_feed() || is_admin() || ! apply_filters( 'zs_seo_replace_site_graph', true ) ) {
		return;
	}
	ob_start( 'zs_seo_strip_foreign_site_graph' );
}
add_action( 'template_redirect', 'zs_seo_start_site_graph_buffer', 0 );

/**
 * A WebPage node on the Spanish home page (/es/), tied to the site and its videos.
 * Add more Spanish pages with the zs_seo_webpage_paths filter.
 */
function zs_seo_output_webpage_schema() {
	if ( ! is_singular() ) {
		return;
	}
	$post = get_queried_object();
	if ( ! $post instanceof WP_Post || 'publish' !== $post->post_status ) {
		return;
	}
	$page_url = get_permalink( $post );
	$path     = zs_seo_relative_path( $page_url );
	if ( ! $path || ! in_array( $path, apply_filters( 'zs_seo_webpage_paths', array( '/es/' ) ), true ) ) {
		return;
	}

	$description = get_post_meta( $post->ID, 'advanced_seo_description', true );
	if ( '' === trim( (string) $description ) ) {
		$description = has_excerpt( $post ) ? get_the_excerpt( $post ) : '';
	}
	$description = trim( wp_strip_all_tags( html_entity_decode( (string) $description, ENT_QUOTES, 'UTF-8' ) ) );

	$data = array(
		'@context'      => 'https://schema.org',
		'@type'         => 'WebPage',
		'@id'           => $page_url . '#webpage',
		'url'           => $page_url,
		'name'          => wp_strip_all_tags( html_entity_decode( (string) wp_get_document_title(), ENT_QUOTES, 'UTF-8' ) ),
		'inLanguage'    => zs_seo_is_spanish_path( $path ) ? 'es-MX' : 'en-US',
		'isPartOf'      => array(
			'@type' => 'WebSite',
			'@id'   => zs_seo_website_id(),
			'name'  => 'ZornScience',
			'url'   => home_url( '/' ),
		),
		'about'         => array( '@id' => zs_seo_organization_id() ),
		'datePublished' => get_post_time( 'c', true, $post ),
	);
	if ( '' !== $description ) {
		$data['description'] = $description;
	}
	if ( ! zs_seo_is_skipped_path( $path ) ) {
		$video_refs = array();
		foreach ( zs_seo_find_youtube_ids( $post->post_content ) as $id ) {
			$video_refs[] = array( '@id' => $page_url . '#video-' . $id );
		}
		if ( $video_refs ) {
			$data['video'] = $video_refs;
		}
	}

	$json = wp_json_encode( $data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP );
	if ( $json ) {
		echo "\n<script type=\"application/ld+json\" class=\"zs-webpage-schema\">" . $json . "</script>\n";
	}
}
add_action( 'wp_head', 'zs_seo_output_webpage_schema', 20 );

/**
 * True when the ZornScience Language plugin, which already prints hreflang, is active.
 */
function zs_seo_language_plugin_active() {
	$active = (array) get_option( 'active_plugins', array() );
	if ( is_multisite() ) {
		$active = array_merge( $active, array_keys( (array) get_site_option( 'active_sitewide_plugins', array() ) ) );
	}
	foreach ( $active as $plugin_file ) {
		if ( 0 === strpos( (string) $plugin_file, 'zornscience-language/' ) ) {
			return true;
		}
	}
	return false;
}

/**
 * Look up a published page or post by its site-relative path.
 */
function zs_seo_published_url_for_path( $path ) {
	if ( '/' === $path ) {
		return home_url( '/' );
	}
	$page = get_page_by_path( trim( $path, '/' ), OBJECT, array( 'page', 'post' ) );
	if ( $page && 'publish' === $page->post_status ) {
		return get_permalink( $page );
	}
	return null;
}

/**
 * Fallback hreflang: en, es, and x-default for pages that have both language versions.
 * English pages live at /path/ and Spanish twins at /es/path/.
 * Skipped while the ZornScience Language plugin is active, to avoid duplicate tags.
 * Force it on or off with the zs_seo_output_hreflang filter.
 */
function zs_seo_output_hreflang() {
	$enabled = apply_filters( 'zs_seo_output_hreflang', ! zs_seo_language_plugin_active() );
	if ( ! $enabled || ! ( is_singular() || is_front_page() ) ) {
		return;
	}

	$current = is_front_page() ? home_url( '/' ) : get_permalink( get_queried_object() );
	$path    = $current ? zs_seo_relative_path( $current ) : null;
	if ( ! $path ) {
		return;
	}

	if ( zs_seo_is_spanish_path( $path ) ) {
		$en_path = ( '/es/' === $path ) ? '/' : substr( $path, 3 );
		$es_path = $path;
	} else {
		$en_path = $path;
		$es_path = ( '/' === $path ) ? '/es/' : '/es' . $path;
	}

	$en_url = zs_seo_published_url_for_path( $en_path );
	$es_url = zs_seo_published_url_for_path( $es_path );
	if ( ! $en_url || ! $es_url ) {
		return;
	}

	printf( "<link rel=\"alternate\" hreflang=\"en\" href=\"%s\" />\n", esc_url( $en_url ) );
	printf( "<link rel=\"alternate\" hreflang=\"es\" href=\"%s\" />\n", esc_url( $es_url ) );
	printf( "<link rel=\"alternate\" hreflang=\"x-default\" href=\"%s\" />\n", esc_url( $en_url ) );
}
add_action( 'wp_head', 'zs_seo_output_hreflang', 5 );
