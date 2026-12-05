<?php
/**
 * Plugin Name: ZornScience Font Speed
 * Description: Loads a 51 KB Latin subset of Inter (weights 400-700) with font-display: swap and preloads it instead of the full 349 KB file. Deactivate to go back to the theme's original font loading.
 * Version: 1.0.0
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }

function zs_font_speed_url() {
	return plugins_url( 'fonts/InterVariable-latin.woff2', __FILE__ ) . '?v=1.0.0';
}

function zs_font_speed_filter( $html ) {
	if ( ! is_string( $html ) || false === strpos( $html, '</head>' ) ) {
		return $html;
	}
	$url = esc_url( zs_font_speed_url() );
	// Latin, Latin-1 (includes n-tilde, accents, inverted ? and !), punctuation, symbols the lessons use.
	$range = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+2070-209F,U+20AC,U+2122,U+2190-2193,U+21C4,U+21CC,U+2212,U+2215,U+2248,U+2260,U+2264-2265,U+2713,U+0394,U+03A9,U+03BC,U+03C0';
	$css  = '<style id="zs-font-speed">@font-face{font-family:Inter;font-style:normal;font-weight:400 700;font-display:swap;src:url("' . $url . '") format("woff2");unicode-range:' . $range . ';}</style>';
	// Swap the old font file preload for the small one.
	$html = preg_replace( '#<link rel="preload" href="[^"]*/InterVariable\.woff2"[^>]*>#', '<link rel="preload" href="' . $url . '" as="font" type="font/woff2" crossorigin>', $html, 1 );
	// Theme font-display: fallback becomes swap for any Inter face.
	$html = preg_replace( '#(@font-face\{font-family:Inter;[^}]*?)font-display:fallback#', '$1font-display:swap', $html );
	// Put the subset face after the theme faces so it wins where ranges overlap.
	return str_replace( '</head>', $css . '</head>', $html );
}

add_action( 'template_redirect', function () {
	if ( is_admin() || is_feed() || is_robots() ) { return; }
	ob_start( 'zs_font_speed_filter' );
}, 0 );
