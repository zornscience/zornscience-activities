<?php
/**
 * Plugin Name: ZornScience Learning Resource
 * Description: Adds LearningResource structured data (author tied to the About page Person, optional reviewed date) to lesson pages, unit overview pages, and lab pages, plus a small "By Nick Zorn" byline on lesson, unit and lab pages that links to About, plus small additions to the Organization on the English home page and a WebPage node on the Spanish home page.
 * Version: 1.3.0
 * Author: Nick Zorn
 * License: GPL-2.0-or-later
 * Requires at least: 6.4
 * Requires PHP: 7.4
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'ZS_LR_VERSION', '1.3.0' );

/* -------------------------------------------------------------------------
 * Fixed identifiers. The Person @id must match the Person on the About page.
 * ---------------------------------------------------------------------- */
function zs_lr_person_id() {
	return 'https://zornscience.org/about/#nick-zorn';
}

function zs_lr_about_url() {
	return 'https://zornscience.org/about/';
}

function zs_lr_website_id() {
	return 'https://zornscience.org/#website';
}

function zs_lr_courses() {
	return array(
		'chemistry'           => 'Chemistry',
		'ap-chemistry'        => 'AP Chemistry',
		'physics'             => 'Physics',
		'quantitative-skills' => 'Quantitative Skills',
		'biology'             => 'Biology',
	);
}

/* -------------------------------------------------------------------------
 * Lesson pages that get no markup from this plugin for now. These are the
 * pages in an SEO title or description test: change one thing per page at a
 * time. Matched on the last part of the page path, so the Spanish twins are
 * skipped too. Remove a slug here (or use the zs_lr_skip_slugs filter) when
 * its test is finished.
 * ---------------------------------------------------------------------- */
function zs_lr_skip_slugs() {
	return apply_filters(
		'zs_lr_skip_slugs',
		array(
			'net-force',
			'friction-and-thermal-energy',
			'models-of-the-atom',
		)
	);
}

/* -------------------------------------------------------------------------
 * Decide which pages get the markup, from the page path alone.
 * Returns null for any other page.
 *
 * Unit pages:   /science/{course}/{unit}/             (3 parts)
 * Lessons:      /science/{course}/{unit}/{lesson}/    (4 parts)
 * Physical lab: /teaching/physical-labs/{lab}/
 * Virtual labs: /teaching/virtual-labs/{chemistry|physics}/
 * Spanish twins live under /es/ and get the same treatment.
 * ---------------------------------------------------------------------- */
function zs_lr_context_for_path( $path ) {
	$path = trim( (string) $path, '/' );
	if ( '' === $path ) {
		return null;
	}
	$segs = explode( '/', $path );
	$lang = 'en';
	if ( 'es' === $segs[0] ) {
		$lang = 'es';
		array_shift( $segs );
	}
	$count = count( $segs );
	if ( 3 !== $count && 4 !== $count ) {
		return null;
	}

	$courses = zs_lr_courses();

	if ( 'science' === $segs[0] && isset( $courses[ $segs[1] ] ) ) {
		if ( 3 === $count ) {
			return array(
				'kind'   => 'unit',
				'lang'   => $lang,
				'course' => $courses[ $segs[1] ],
				'byline' => true,
			);
		}
		if ( in_array( $segs[3], zs_lr_skip_slugs(), true ) ) {
			return null;
		}
		return array(
			'kind'   => 'lesson',
			'lang'   => $lang,
			'course' => $courses[ $segs[1] ],
			'byline' => true,
		);
	}
	if ( 3 !== $count ) {
		return null;
	}
	if ( 'teaching' === $segs[0] && 'physical-labs' === $segs[1] ) {
		return array(
			'kind'   => 'lab',
			'lang'   => $lang,
			'course' => '',
			'byline' => true,
		);
	}
	if ( 'teaching' === $segs[0] && 'virtual-labs' === $segs[1] && in_array( $segs[2], array( 'chemistry', 'physics' ), true ) ) {
		return array(
			'kind'   => 'virtual-labs',
			'lang'   => $lang,
			'course' => 'chemistry' === $segs[2] ? 'Chemistry' : 'Physics',
			'byline' => true,
		);
	}
	return null;
}

function zs_lr_current_context() {
	if ( ! is_singular( 'page' ) ) {
		return null;
	}
	$permalink = get_permalink();
	if ( ! $permalink ) {
		return null;
	}
	$path = wp_parse_url( $permalink, PHP_URL_PATH );
	$ctx  = zs_lr_context_for_path( $path );

	/**
	 * Lets other code add or remove pages. Return null to skip a page.
	 */
	return apply_filters( 'zs_lr_context', $ctx, get_the_ID() );
}

/* -------------------------------------------------------------------------
 * Text that depends on language.
 * ---------------------------------------------------------------------- */
function zs_lr_resource_type( $ctx ) {
	if ( 'es' === $ctx['lang'] ) {
		$types = array(
			'unit'         => 'Resumen de unidad',
			'lesson'       => 'Lección',
			'lab'          => 'Actividad de laboratorio',
			'virtual-labs' => 'Colección de laboratorios virtuales',
		);
	} else {
		$types = array(
			'unit'         => 'Unit overview',
			'lesson'       => 'Lesson',
			'lab'          => 'Lab activity',
			'virtual-labs' => 'Virtual lab collection',
		);
	}
	return isset( $types[ $ctx['kind'] ] ) ? $types[ $ctx['kind'] ] : '';
}

function zs_lr_months_es() {
	return array( '', 'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre' );
}

function zs_lr_format_date( $timestamp, $lang ) {
	if ( 'es' === $lang ) {
		$months = zs_lr_months_es();
		$m      = (int) gmdate( 'n', $timestamp );
		return gmdate( 'j', $timestamp ) . ' de ' . $months[ $m ] . ' de ' . gmdate( 'Y', $timestamp );
	}
	return gmdate( 'F j, Y', $timestamp );
}

/* -------------------------------------------------------------------------
 * Page facts, read from the current post.
 * ---------------------------------------------------------------------- */
function zs_lr_description( $post_id ) {
	$desc = get_post_meta( $post_id, 'advanced_seo_description', true );
	if ( ! is_string( $desc ) || '' === trim( $desc ) ) {
		$desc = get_the_excerpt( $post_id );
	}
	$desc = trim( preg_replace( '/\s+/', ' ', wp_strip_all_tags( (string) $desc ) ) );
	return $desc;
}

/*
 * Unit and lab pages: the "last updated" date is deliberate, not automatic.
 * Lesson pages: the date is the page's modified date, unless zs_last_reviewed
 * is set, which wins. The visible line and dateModified use the same value.
 * Set a custom field named zs_last_reviewed (for example 2026-11-14) on a page
 * to show a Last updated line and emit dateModified. With no field, neither appears.
 */
function zs_lr_modified_ts( $post_id, $kind = '' ) {
	$raw = get_post_meta( $post_id, 'zs_last_reviewed', true );
	if ( ! is_string( $raw ) || '' === trim( $raw ) ) {
		if ( 'lesson' !== $kind ) {
			return 0;
		}
		/* Lesson pages always show a date: the page's modified date in the site's time zone. */
		$raw = get_post_modified_time( 'Y-m-d', false, $post_id );
		if ( ! is_string( $raw ) || '' === $raw ) {
			return 0;
		}
	}
	$ts = strtotime( trim( $raw ) . ' 12:00:00 UTC' );
	return $ts ? (int) $ts : 0;
}

function zs_lr_published_ts( $post_id ) {
	$ts = get_post_time( 'U', true, $post_id );
	return $ts ? (int) $ts : 0;
}

/* The unit overview a lesson belongs to: the lesson URL minus its last part. */
function zs_lr_unit_url( $lesson_url ) {
	$trimmed = rtrim( (string) $lesson_url, '/' );
	$pos     = strrpos( $trimmed, '/' );
	if ( false === $pos ) {
		return '';
	}
	return substr( $trimmed, 0, $pos + 1 );
}

/* -------------------------------------------------------------------------
 * The structured data.
 * ---------------------------------------------------------------------- */
function zs_lr_build_schema( $ctx, $facts ) {
	$website = array(
		'@type' => 'WebSite',
		'@id'   => zs_lr_website_id(),
		'name'  => 'ZornScience',
		'url'   => 'https://zornscience.org/',
	);

	$data = array(
		'@context'             => 'https://schema.org',
		'@type'                => 'LearningResource',
		'@id'                  => $facts['url'] . '#learningresource',
		'url'                  => $facts['url'],
		'name'                 => $facts['title'],
		'inLanguage'           => 'es' === $ctx['lang'] ? 'es-MX' : 'en-US',
		'learningResourceType' => zs_lr_resource_type( $ctx ),
		'educationalLevel'     => 'High School',
		'isAccessibleForFree'  => true,
		'license'              => 'https://creativecommons.org/licenses/by-nc-sa/4.0/',
		'audience'             => array(
			'@type'           => 'EducationalAudience',
			'educationalRole' => 'student',
		),
		'author'               => array(
			'@type' => 'Person',
			'@id'   => zs_lr_person_id(),
			'name'  => 'Nick Zorn',
			'url'   => zs_lr_about_url(),
		),
		'isPartOf'             => $website,
	);

	if ( 'lesson' === $ctx['kind'] ) {
		$unit = zs_lr_unit_url( $facts['url'] );
		if ( '' !== $unit ) {
			$data['isPartOf'] = array(
				$website,
				array(
					'@type' => 'LearningResource',
					'@id'   => $unit . '#learningresource',
					'url'   => $unit,
				),
			);
		}
	}

	if ( '' !== $facts['description'] ) {
		$data['description'] = $facts['description'];
	}
	if ( '' !== $ctx['course'] ) {
		$data['about'] = array(
			'@type' => 'Thing',
			'name'  => $ctx['course'],
		);
	}
	if ( $facts['published'] ) {
		$data['datePublished'] = gmdate( 'c', $facts['published'] );
	}
	if ( $facts['modified'] ) {
		$data['dateModified'] = gmdate( 'c', $facts['modified'] );
	}

	return apply_filters( 'zs_lr_schema', $data, $ctx );
}

function zs_lr_facts( $ctx ) {
	$post_id = get_the_ID();
	return array(
		'url'         => get_permalink( $post_id ),
		'title'       => wp_strip_all_tags( get_the_title( $post_id ) ),
		'description' => zs_lr_description( $post_id ),
		'published'   => zs_lr_published_ts( $post_id ),
		'modified'    => zs_lr_modified_ts( $post_id, $ctx['kind'] ),
	);
}

function zs_lr_print_schema() {
	$ctx = zs_lr_current_context();
	if ( ! $ctx ) {
		return;
	}
	$data = zs_lr_build_schema( $ctx, zs_lr_facts( $ctx ) );
	$json = wp_json_encode( $data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP );
	if ( ! $json ) {
		return;
	}
	echo "\n<script type=\"application/ld+json\" id=\"zs-learning-resource\">" . $json . "</script>\n";
}
add_action( 'wp_head', 'zs_lr_print_schema', 30 );

/* -------------------------------------------------------------------------
 * The visible byline: "By Nick Zorn" (linked to About) and the updated date.
 * Shown on unit overview and lab pages only; lesson pages get the markup but
 * no visible line. It goes right after the first <h1> inside the page
 * content, or at the top of the content when the content has no <h1>.
 * ---------------------------------------------------------------------- */
function zs_lr_byline_html( $ctx, $modified_ts ) {
	$lesson = 'lesson' === $ctx['kind'];
	$about  = esc_url( zs_lr_about_url() );
	if ( 'es' === $ctx['lang'] ) {
		if ( $lesson ) {
			$about = esc_url( home_url( '/es/about/' ) );
		}
		$line = 'Por <a href="' . $about . '" rel="author">Nick Zorn</a>';
		if ( $modified_ts ) {
			$line .= ' &middot; Actualizado el <time datetime="' . esc_attr( gmdate( 'Y-m-d', $modified_ts ) ) . '">' . esc_html( zs_lr_format_date( $modified_ts, 'es' ) ) . '</time>';
		}
	} else {
		$line = 'By <a href="' . $about . '" rel="author">Nick Zorn</a>';
		if ( $modified_ts ) {
			$label = $lesson ? 'Updated' : 'Last updated';
			$line .= ' &middot; ' . $label . ' <time datetime="' . esc_attr( gmdate( 'Y-m-d', $modified_ts ) ) . '">' . esc_html( zs_lr_format_date( $modified_ts, 'en' ) ) . '</time>';
		}
	}
	return '<p class="zs-byline' . ( $lesson ? ' zs-byline-lesson' : '' ) . ' has-small-font-size">' . $line . '</p>';
}

function zs_lr_insert_byline( $content, $byline ) {
	if ( preg_match( '#</h1>#i', $content, $m, PREG_OFFSET_CAPTURE ) ) {
		$pos = $m[0][1] + strlen( $m[0][0] );
		return substr( $content, 0, $pos ) . "\n" . $byline . "\n" . substr( $content, $pos );
	}
	return $byline . "\n" . $content;
}

function zs_lr_filter_content( $content ) {
	if ( is_admin() || is_feed() || ! in_the_loop() || ! is_main_query() ) {
		return $content;
	}
	if ( false !== strpos( $content, 'zs-byline' ) ) {
		return $content;
	}
	$ctx = zs_lr_current_context();
	if ( ! $ctx || empty( $ctx['byline'] ) ) {
		return $content;
	}
	return zs_lr_insert_byline( $content, zs_lr_byline_html( $ctx, zs_lr_modified_ts( get_the_ID(), $ctx['kind'] ) ) );
}
add_filter( 'the_content', 'zs_lr_filter_content', 20 );

function zs_lr_print_style() {
	$ctx = zs_lr_current_context();
	if ( ! $ctx || empty( $ctx['byline'] ) ) {
		return;
	}
	echo "\n<style id=\"zs-byline-css\">.zs-byline{margin:.25rem 0 1.25rem;opacity:.85}.zs-byline a{text-decoration:underline}.zs-byline-lesson{opacity:1;color:#5f5f5f;font-size:.875rem}.zs-byline-lesson a{color:inherit}</style>\n";
}
add_action( 'wp_head', 'zs_lr_print_style', 31 );

/* -------------------------------------------------------------------------
 * Home pages. Other code on the site already prints the Organization and
 * WebSite nodes. This adds only what is missing, under the same @id values so
 * search engines merge the nodes: more sameAs links and a founder link to the
 * About Person on the English home page, and a WebPage node on /es/.
 * ---------------------------------------------------------------------- */
function zs_lr_home_kind() {
	if ( ! is_singular( 'page' ) && ! is_front_page() ) {
		return '';
	}
	$permalink = get_permalink();
	if ( ! $permalink ) {
		return '';
	}
	$path = trim( (string) wp_parse_url( $permalink, PHP_URL_PATH ), '/' );
	if ( '' === $path ) {
		return 'en';
	}
	return 'es' === $path ? 'es' : '';
}

function zs_lr_home_schema( $kind ) {
	$org_id = 'https://zornscience.org/#organization';
	if ( 'en' === $kind ) {
		$node = array(
			'@type'   => 'Organization',
			'@id'     => $org_id,
			'sameAs'  => array(
				'https://www.instagram.com/zornscience',
				'https://www.youtube.com/@ZornScience',
				'https://github.com/zornscience',
			),
			'founder' => array( '@id' => zs_lr_person_id() ),
		);
	} else {
		$node = array(
			'@type'      => 'WebPage',
			'@id'        => 'https://zornscience.org/es/#webpage',
			'url'        => 'https://zornscience.org/es/',
			'name'       => wp_strip_all_tags( get_the_title( get_the_ID() ) ),
			'inLanguage' => 'es-MX',
			'isPartOf'   => array( '@id' => zs_lr_website_id() ),
			'publisher'  => array( '@id' => $org_id ),
		);
		$desc = zs_lr_description( get_the_ID() );
		if ( '' !== $desc ) {
			$node['description'] = $desc;
		}
	}
	return apply_filters(
		'zs_lr_home_schema',
		array(
			'@context' => 'https://schema.org',
			'@graph'   => array( $node ),
		),
		$kind
	);
}

function zs_lr_print_home_schema() {
	$kind = zs_lr_home_kind();
	if ( '' === $kind ) {
		return;
	}
	$json = wp_json_encode( zs_lr_home_schema( $kind ), JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP );
	if ( ! $json ) {
		return;
	}
	echo "\n<script type=\"application/ld+json\" id=\"zs-home-schema\">" . $json . "</script>\n";
}
add_action( 'wp_head', 'zs_lr_print_home_schema', 32 );
