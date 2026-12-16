<?php
/**
 * Plugin Name:       ZornScience Tutor
 * Description:       A chemistry, physics, and biology tutor for students. Guides students with questions instead of giving answers. Supports photos of student work and voice typing. Use the [zornscience_tutor] shortcode on any page.
 * Version:           1.9.10
 * Requires at least: 6.0
 * Requires PHP:      7.4
 * Author:            ZornScience
 * License:           GPL-2.0-or-later
 * Text Domain:       zornscience-tutor
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'ZST_VERSION', '1.9.10' );
define( 'ZST_FILE', __FILE__ );
define( 'ZST_DIR', plugin_dir_path( __FILE__ ) );
define( 'ZST_URL', plugin_dir_url( __FILE__ ) );
define( 'ZST_OPTION', 'zst_settings' );
define( 'ZST_KEY_OPTION', 'zst_api_key' );
define( 'ZST_STATS_OPTION', 'zst_usage_stats' );
define( 'ZST_API_URL', 'https://api.anthropic.com/v1/messages' );
// Request and image limits. The browser sends one JPEG of at most 1568 px a side,
// so these only stop oversized requests that do not come from the chat page.
define( 'ZST_MAX_BODY_BYTES', 4500000 );
define( 'ZST_MAX_MESSAGES', 100 );
define( 'ZST_MAX_IMAGE_EDGE', 3072 );
define( 'ZST_MAX_IMAGE_PIXELS', 9500000 );
// Age screen. A pass lasts about 24 hours and lives only in the visitor's browser. The age endpoint is limited per
// visitor (the same salted daily IP hash as the chat limits). Either limit can be set in wp-config.php.
define( 'ZST_AGE_TTL', 86400 );
if ( ! defined( 'ZST_AGE_PER_HOUR' ) ) {
	define( 'ZST_AGE_PER_HOUR', 30 );
}
if ( ! defined( 'ZST_AGE_PER_DAY' ) ) {
	define( 'ZST_AGE_PER_DAY', 100 );
}
// Prototype tools, photo read-back, lesson context and Socratic reminder (includes/prototype.php). Off unless
// wp-config.php sets define( 'ZST_PROTOTYPE', true ); for a staging trial. Off, the tutor behaves exactly as before.
require_once ZST_DIR . 'includes/prototype.php';

/**
 * The Anthropic API key. A ZST_API_KEY constant in wp-config.php wins over the
 * key saved in Settings, so the key can be kept out of the database and backups.
 */
function zst_api_key() {
	if ( defined( 'ZST_API_KEY' ) && is_string( ZST_API_KEY ) && '' !== trim( ZST_API_KEY ) ) {
		return trim( ZST_API_KEY );
	}
	return (string) get_option( ZST_KEY_OPTION, '' );
}

/* -------------------------------------------------------------------------
 * Settings
 * ---------------------------------------------------------------------- */

/**
 * Default settings. Limits are tuned for a public site.
 */
function zst_defaults() {
	return array(
		'enabled'            => 1,
		'age_gate'           => 1,
		'model'              => 'claude-haiku-5-5',
		'bot_name'           => 'ZornScience Tutor',
		'bot_name_es'        => 'Tutor de ZornScience',
		'welcome'            => "Hey there! I'm the ZornScience Tutor. Stuck on a chemistry, physics, or biology problem? Tell me what you're working on and how far you've gotten, and we'll figure it out together.",
		'welcome_es'         => "¡Hola! Soy el tutor de ZornScience. ¿Tienes un problema de química, física o biología que no te sale? Cuéntame en qué estás trabajando y hasta dónde llegaste, y lo resolvemos juntos.",
		'avatar_url'         => '',
		'max_tokens'         => 1500,
		'history_messages'   => 12,
		'max_input_chars'    => 1500,
		'per_visitor_hour'   => 15,
		'per_visitor_day'    => 50,
		'site_daily_cap'     => 2000,
		'cap_alert'          => 1,
		'cap_alert_percent'  => 80,
		'lesson_context'     => 1,
		'images_enabled'     => 1,
		'images_per_day'     => 10,
		'voice_enabled'      => 1,
		'link_pages'         => 1,
		'exclude_slugs'      => '',
		'price_input'        => 0.10,
		'price_output'       => 0.50,
		'system_prompt'      => '',
	);
}

function zst_default_prompt() {
	$file = ZST_DIR . 'includes/default-prompt.txt';
	return file_exists( $file ) ? trim( (string) file_get_contents( $file ) ) : '';
}

/**
 * Compares prompts while ignoring line endings and extra spaces, which
 * browsers change when a settings form is submitted.
 */
function zst_prompt_norm( $text ) {
	return trim( preg_replace( '/\s+/', ' ', str_replace( "\r\n", "\n", (string) $text ) ) );
}

/**
 * True when a saved prompt is just a built-in prompt (current or older),
 * so the plugin keeps using its newest built-in version.
 */
function zst_is_builtin_prompt( $text ) {
	$n = zst_prompt_norm( $text );
	if ( '' === $n || zst_prompt_norm( zst_default_prompt() ) === $n ) {
		return true;
	}
	// Built-in prompts from versions 1.0, 1.1, and 1.5 (chemistry and physics only), 1.9.4 (before the
	// personal details and disclosure rules), and 1.9.5.
	$older = array( '2422d53521c4fe4750b991e03ef86d27', 'a5a2b5b0158f1139b114c4f6fead96a5', '85147c4d9bbbb25b4e1e67a01052cc0f', 'f77681c4174962cedeccf77098c0b959', '808b41bf57904e7a5a3e9a1f64fdcc24' );
	return in_array( md5( $n ), $older, true );
}

function zst_get_settings() {
	$saved    = get_option( ZST_OPTION, array() );
	$settings = wp_parse_args( is_array( $saved ) ? $saved : array(), zst_defaults() );
	// Move sites that saved the old default name and welcome to the new ones.
	if ( 'ZornScience Bot' === $settings['bot_name'] ) {
		$settings['bot_name'] = 'ZornScience Tutor';
	}
	$old_welcome_en = array(
		"Hi! I'm the ZornScience Bot. I can help you work through chemistry and physics problems. Tell me what you're working on and what you've tried so far.",
		"Hey there! I'm the ZornScience Tutor. Stuck on a chemistry or physics problem? Tell me what you're working on and how far you've gotten, and we'll figure it out together.",
	);
	$old_welcome_es = array(
		'¡Hola! Soy el ZornScience Tutor. ¿Tienes un problema de química o física que no te sale? Cuéntame en qué estás trabajando y hasta dónde llegaste, y lo resolvemos juntos.',
		'¡Hola! Soy el ZornScience Tutor. ¿Tienes un problema de química, física o biología que no te sale? Cuéntame en qué estás trabajando y hasta dónde llegaste, y lo resolvemos juntos.',
	);
	foreach ( $old_welcome_en as $old ) {
		if ( zst_prompt_norm( $settings['welcome'] ) === zst_prompt_norm( $old ) ) {
			$settings['welcome'] = zst_defaults()['welcome'];
		}
	}
	foreach ( $old_welcome_es as $old ) {
		if ( zst_prompt_norm( $settings['welcome_es'] ) === zst_prompt_norm( $old ) ) {
			$settings['welcome_es'] = zst_defaults()['welcome_es'];
		}
	}
	if ( zst_is_builtin_prompt( $settings['system_prompt'] ) ) {
		$settings['system_prompt'] = zst_default_prompt();
	}
	return $settings;
}

register_activation_hook( __FILE__, 'zst_activate' );
function zst_activate() {
	if ( false === get_option( ZST_OPTION ) ) {
		add_option( ZST_OPTION, zst_defaults(), '', false );
	}
}

add_action( 'admin_menu', 'zst_admin_menu' );
function zst_admin_menu() {
	add_options_page(
		'ZornScience Tutor',
		'ZornScience Tutor',
		'manage_options',
		'zornscience-tutor',
		'zst_render_settings_page'
	);
}

add_filter( 'plugin_action_links_' . plugin_basename( __FILE__ ), 'zst_action_links' );
function zst_action_links( $links ) {
	array_unshift( $links, '<a href="' . esc_url( admin_url( 'options-general.php?page=zornscience-tutor' ) ) . '">Settings</a>' );
	return $links;
}

add_action( 'admin_post_zst_save_settings', 'zst_handle_save_settings' );
function zst_handle_save_settings() {
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( 'Not allowed.' );
	}
	check_admin_referer( 'zst_save_settings' );

	$in  = wp_unslash( $_POST );
	$def = zst_defaults();
	$out = array();

	$out['enabled']          = empty( $in['enabled'] ) ? 0 : 1;
	$out['age_gate']         = empty( $in['age_gate'] ) ? 0 : 1;
	$out['model']            = sanitize_text_field( $in['model'] ?? $def['model'] );
	$out['bot_name']         = sanitize_text_field( $in['bot_name'] ?? $def['bot_name'] );
	$out['bot_name_es']      = sanitize_text_field( $in['bot_name_es'] ?? $def['bot_name_es'] );
	$out['welcome']          = sanitize_textarea_field( $in['welcome'] ?? $def['welcome'] );
	$out['welcome_es']       = sanitize_textarea_field( $in['welcome_es'] ?? $def['welcome_es'] );
	$out['avatar_url']       = esc_url_raw( $in['avatar_url'] ?? '' );
	$out['max_tokens']       = max( 300, min( 8000, absint( $in['max_tokens'] ?? $def['max_tokens'] ) ) );
	$out['history_messages'] = max( 2, min( 40, absint( $in['history_messages'] ?? $def['history_messages'] ) ) );
	$out['max_input_chars']  = max( 100, min( 6000, absint( $in['max_input_chars'] ?? $def['max_input_chars'] ) ) );
	$out['per_visitor_hour'] = max( 1, absint( $in['per_visitor_hour'] ?? $def['per_visitor_hour'] ) );
	$out['per_visitor_day']  = max( 1, absint( $in['per_visitor_day'] ?? $def['per_visitor_day'] ) );
	$out['site_daily_cap']   = max( 1, absint( $in['site_daily_cap'] ?? $def['site_daily_cap'] ) );
	$out['cap_alert']        = empty( $in['cap_alert'] ) ? 0 : 1;
	$out['cap_alert_percent'] = max( 1, min( 99, absint( $in['cap_alert_percent'] ?? $def['cap_alert_percent'] ) ) );
	$out['lesson_context']   = empty( $in['lesson_context'] ) ? 0 : 1;
	$out['images_enabled']   = empty( $in['images_enabled'] ) ? 0 : 1;
	$out['images_per_day']   = max( 1, absint( $in['images_per_day'] ?? $def['images_per_day'] ) );
	$out['voice_enabled']    = empty( $in['voice_enabled'] ) ? 0 : 1;
	$out['link_pages']       = empty( $in['link_pages'] ) ? 0 : 1;
	$out['exclude_slugs']    = sanitize_text_field( $in['exclude_slugs'] ?? '' );
	$out['price_input']      = max( 0, (float) ( $in['price_input'] ?? $def['price_input'] ) );
	$out['price_output']     = max( 0, (float) ( $in['price_output'] ?? $def['price_output'] ) );

	if ( '' === $out['model'] ) {
		$out['model'] = $def['model'];
	}

	if ( ! empty( $in['reset_prompt'] ) ) {
		$out['system_prompt'] = '';
	} else {
		$prompt = (string) ( $in['system_prompt'] ?? '' );
		// Store blank if identical to the built-in prompt, so plugin updates can improve it.
		$out['system_prompt'] = zst_is_builtin_prompt( $prompt ) ? '' : trim( str_replace( "\r\n", "\n", wp_kses_no_null( $prompt ) ) );
	}

	update_option( ZST_OPTION, $out, false );
	delete_transient( 'zst_site_catalog' );

	// API key: only change when a new value is typed, or when "remove" is checked.
	if ( ! empty( $in['remove_key'] ) ) {
		delete_option( ZST_KEY_OPTION );
	} elseif ( ! empty( $in['api_key'] ) ) {
		$key = trim( sanitize_text_field( $in['api_key'] ) );
		if ( '' !== $key ) {
			update_option( ZST_KEY_OPTION, $key, false );
		}
	}

	if ( ! empty( $in['reset_stats'] ) ) {
		delete_option( ZST_STATS_OPTION );
	}

	wp_safe_redirect( admin_url( 'options-general.php?page=zornscience-tutor&saved=1' ) );
	exit;
}

add_action( 'admin_post_zst_test_connection', 'zst_handle_test_connection' );
function zst_handle_test_connection() {
	if ( ! current_user_can( 'manage_options' ) ) {
		wp_die( 'Not allowed.' );
	}
	check_admin_referer( 'zst_test_connection' );

	$result = zst_call_claude(
		array(
			array(
				'role'    => 'user',
				'content' => 'In one short sentence, what is a mole in chemistry?',
			),
		),
		zst_get_settings()
	);

	$msg = is_wp_error( $result ) ? 'error:' . $result->get_error_message() : 'ok:' . $result['text'];
	set_transient( 'zst_test_result_' . get_current_user_id(), $msg, 120 );
	wp_safe_redirect( admin_url( 'options-general.php?page=zornscience-tutor&tested=1' ) );
	exit;
}

function zst_render_settings_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}
	$s       = zst_get_settings();
	$key     = zst_api_key();
	$has_key = '' !== $key;
	$key_in_config = defined( 'ZST_API_KEY' ) && '' !== trim( (string) ZST_API_KEY );
	$stats   = zst_get_stats();
	?>
	<div class="wrap">
		<h1>ZornScience Tutor</h1>

		<?php if ( isset( $_GET['saved'] ) ) : ?>
			<div class="notice notice-success is-dismissible"><p>Settings saved.</p></div>
		<?php endif; ?>

		<?php
		if ( isset( $_GET['tested'] ) ) {
			$res = get_transient( 'zst_test_result_' . get_current_user_id() );
			delete_transient( 'zst_test_result_' . get_current_user_id() );
			if ( $res ) {
				$ok   = 0 === strpos( $res, 'ok:' );
				$body = substr( $res, $ok ? 3 : 6 );
				echo '<div class="notice ' . ( $ok ? 'notice-success' : 'notice-error' ) . '"><p><strong>' . ( $ok ? 'Connection works.' : 'Connection failed.' ) . '</strong> ' . esc_html( $body ) . '</p></div>';
			}
		}
		?>

		<p>Add the chat to any page or post with the shortcode <code>[zornscience_tutor]</code>.</p>

		<h2>Usage</h2>
		<table class="widefat striped" style="max-width:720px">
			<thead><tr><th>Period</th><th>Messages</th><th>Input tokens</th><th>Cached input</th><th>Output tokens</th><th>Estimated cost</th><th>Saved by caching</th></tr></thead>
			<tbody>
				<?php
				foreach ( array( 'Today' => $stats['today'], 'This month' => $stats['month'], 'All time' => $stats['total'] ) as $label => $row ) {
					$pi    = $s['price_input'] / 1000000;
					$cost  = $row['in'] * $pi + $row['cw'] * $pi * 1.25 + $row['cr'] * $pi * 0.1 + ( $row['out'] / 1000000 ) * $s['price_output'];
					$saved = $row['cr'] * $pi * 0.9 - $row['cw'] * $pi * 0.25;
					printf(
						'<tr><td>%s</td><td>%s</td><td>%s</td><td>%s</td><td>%s</td><td>$%s</td><td>$%s</td></tr>',
						esc_html( $label ),
						esc_html( number_format_i18n( $row['msgs'] ) ),
						esc_html( number_format_i18n( $row['in'] + $row['cw'] ) ),
						esc_html( number_format_i18n( $row['cr'] ) ),
						esc_html( number_format_i18n( $row['out'] ) ),
						esc_html( number_format( $cost, 2 ) ),
						esc_html( number_format( max( 0, $saved ), 2 ) )
					);
				}
				?>
			</tbody>
		</table>
		<p class="description">Cached input is billed at a tenth of the normal input price. Cost is an estimate from the prices below. Your Anthropic Console shows the exact bill. Messages blocked by limits today: <?php echo esc_html( number_format_i18n( $stats['today']['blocked'] ) ); ?>. Replies the model declined for safety (refusals): <?php echo esc_html( number_format_i18n( $stats['today']['ref'] ) ); ?> today, <?php echo esc_html( number_format_i18n( $stats['month']['ref'] ) ); ?> this month. These are counts only. No message text is kept.</p>

		<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
			<input type="hidden" name="action" value="zst_save_settings">
			<?php wp_nonce_field( 'zst_save_settings' ); ?>

			<h2>Connection</h2>
			<table class="form-table" role="presentation">
				<tr>
					<th scope="row">Chat enabled</th>
					<td><label><input type="checkbox" name="enabled" value="1" <?php checked( $s['enabled'], 1 ); ?>> Turn the tutor on for visitors</label>
					<p class="description">Uncheck to pause the tutor instantly. Visitors will see a "taking a break" message.</p></td>
				</tr>
				<tr>
					<th scope="row">Require age screen</th>
					<td><label><input type="checkbox" name="age_gate" value="1" <?php checked( $s['age_gate'], 1 ); ?>> Ask visitors for their age range before the chat opens</label>
					<p class="description">On by default. Visitors choose Under 13, 13 to 17, 18 or older, or Prefer not to answer. The chat opens only for 13 to 17 and 18 or older. Everyone else sees a message pointing to the lessons and is not asked again in that browser for about 24 hours. The answer is not saved on the server. The browser keeps a signed pass for about 24 hours, and the chat refuses requests without a valid one. To pause the tutor for everyone, use "Chat enabled" above.</p></td>
				</tr>
				<tr>
					<th scope="row"><label for="zst_api_key">Anthropic API key</label></th>
					<td>
						<input type="password" id="zst_api_key" name="api_key" class="regular-text" autocomplete="new-password" placeholder="<?php echo $has_key ? esc_attr( 'Saved (ends in ' . substr( $key, -4 ) . '). Type a new key to replace it.' ) : 'sk-ant-...'; ?>">
						<?php if ( $has_key ) : ?>
							<br><label><input type="checkbox" name="remove_key" value="1"> Remove saved key</label>
						<?php endif; ?>
						<p class="description">Stored on your server only. It is never sent to visitors' browsers. Use a key from a dedicated Console workspace with a monthly spend limit.<?php echo $key_in_config ? ' <strong>The key set as ZST_API_KEY in wp-config.php is in use, so this field is ignored.</strong>' : ' To keep the key out of the database and backups, define ZST_API_KEY in wp-config.php instead.'; ?></p>
					</td>
				</tr>
				<tr>
					<th scope="row"><label for="zst_model">Model ID</label></th>
					<td><input type="text" id="zst_model" name="model" value="<?php echo esc_attr( $s['model'] ); ?>" class="regular-text">
					<p class="description">Default: <code>claude-haiku-5-5</code></p></td>
				</tr>
			</table>

			<h2>Limits and cost controls</h2>
			<table class="form-table" role="presentation">
				<tr>
					<th scope="row">Messages per visitor</th>
					<td>
						<input type="number" min="1" name="per_visitor_hour" value="<?php echo esc_attr( $s['per_visitor_hour'] ); ?>" class="small-text"> per hour,
						<input type="number" min="1" name="per_visitor_day" value="<?php echo esc_attr( $s['per_visitor_day'] ); ?>" class="small-text"> per day
						<p class="description">Visitors are counted by a salted hash of their IP address that changes every day. The plain IP address is not stored, and counters from different days cannot be linked. No names or accounts. A second scrambled version of that daily hash is sent to Anthropic with each message as an anonymous visitor ID, so Anthropic can act on abuse without blocking the whole site. The IP address itself is never sent.</p>
					</td>
				</tr>
				<tr>
					<th scope="row">Site-wide daily cap</th>
					<td><input type="number" min="1" name="site_daily_cap" value="<?php echo esc_attr( $s['site_daily_cap'] ); ?>" class="small-text"> messages per day for all visitors combined
					<p class="description">A safety net if someone gets around the per-visitor limits.</p>
					<label><input type="checkbox" name="cap_alert" value="1" <?php checked( $s['cap_alert'], 1 ); ?>> Email the site administrator when the cap is close and when it is reached</label><br>
					Warn at <input type="number" min="1" max="99" name="cap_alert_percent" value="<?php echo esc_attr( $s['cap_alert_percent'] ); ?>" class="small-text">% of the cap
					<p class="description">At most one warning and one "reached" email per day, sent to the address under Settings, General. The email has message counts only, nothing about students.</p></td>
				</tr>
				<tr>
					<th scope="row">Lesson context</th>
					<td>
						<label><input type="checkbox" name="lesson_context" value="1" <?php checked( $s['lesson_context'], 1 ); ?>> When a student opens the tutor from a lesson page, tell the tutor which lesson it was</label>
						<p class="description">The Tutor links on lesson pages (the header button and menu link on /science/ pages and virtual labs) carry the lesson page's address, for example /tutor/?lesson=/science/chemistry/unit-6-stoichiometry/. The tutor uses it only if it matches a published page on this site, and the model sees only that page's title and link, so the student does not have to say which unit they are on. The address is a public lesson page, never anything the student typed, and nothing about the student is added. Turn this off and the links go back to plain /tutor/.</p>
					</td>
				</tr>
				<tr>
					<th scope="row">Photo uploads</th>
					<td>
						<label><input type="checkbox" name="images_enabled" value="1" <?php checked( $s['images_enabled'], 1 ); ?>> Let students attach a photo or screenshot of their work</label><br>
						<input type="number" min="1" name="images_per_day" value="<?php echo esc_attr( $s['images_per_day'] ); ?>" class="small-text"> photos per visitor per day
						<p class="description">Photos are shrunk in the browser before upload and only the newest one is sent, so each costs a fraction of a cent. The server re-saves each photo as a plain JPEG, which drops hidden data such as location tags. Photos are not saved on your server.</p>
					</td>
				</tr>
				<tr>
					<th scope="row">Max reply length</th>
					<td><input type="number" min="300" max="8000" name="max_tokens" value="<?php echo esc_attr( $s['max_tokens'] ); ?>" class="small-text"> tokens
					<p class="description">Includes any thinking the model does before replying. 1500 is plenty for short tutoring replies.</p></td>
				</tr>
				<tr>
					<th scope="row">Conversation memory</th>
					<td><input type="number" min="2" max="40" name="history_messages" value="<?php echo esc_attr( $s['history_messages'] ); ?>" class="small-text"> most recent messages sent with each request</td>
				</tr>
				<tr>
					<th scope="row">Max student message</th>
					<td><input type="number" min="100" max="6000" name="max_input_chars" value="<?php echo esc_attr( $s['max_input_chars'] ); ?>" class="small-text"> characters</td>
				</tr>
				<tr>
					<th scope="row">Prices (for the estimate)</th>
					<td>$<input type="number" step="0.01" min="0" name="price_input" value="<?php echo esc_attr( $s['price_input'] ); ?>" class="small-text"> input /
						$<input type="number" step="0.01" min="0" name="price_output" value="<?php echo esc_attr( $s['price_output'] ); ?>" class="small-text"> output, per million tokens</td>
				</tr>
			</table>

			<h2>Appearance</h2>
			<table class="form-table" role="presentation">
				<tr>
					<th scope="row"><label for="zst_bot_name">Tutor name</label></th>
					<td><input type="text" id="zst_bot_name" name="bot_name" value="<?php echo esc_attr( $s['bot_name'] ); ?>" class="regular-text"></td>
				</tr>
				<tr>
					<th scope="row"><label for="zst_bot_name_es">Tutor name (Spanish)</label></th>
					<td><input type="text" id="zst_bot_name_es" name="bot_name_es" value="<?php echo esc_attr( $s['bot_name_es'] ); ?>" class="regular-text">
					<p class="description">Shown at the top of the chat when it is in Español.</p></td>
				</tr>
				<tr>
					<th scope="row"><label for="zst_avatar">Avatar image URL</label></th>
					<td><input type="url" id="zst_avatar" name="avatar_url" value="<?php echo esc_attr( $s['avatar_url'] ); ?>" class="regular-text">
					<p class="description">Optional. Upload your cartoon avatar to the Media Library and paste its URL here. Leave blank for an atom icon.</p></td>
				</tr>
				<tr>
					<th scope="row">Voice</th>
					<td><label><input type="checkbox" name="voice_enabled" value="1" <?php checked( $s['voice_enabled'], 1 ); ?>> Show the microphone and read-aloud buttons</label>
					<p class="description">Uses the visitor's browser speech features, so there is no extra cost. The microphone works in Chrome, Edge, and Safari.</p></td>
				</tr>
				<tr>
					<th scope="row"><label for="zst_welcome">Welcome message</label></th>
					<td><textarea id="zst_welcome" name="welcome" rows="3" class="large-text"><?php echo esc_textarea( $s['welcome'] ); ?></textarea></td>
				</tr>
				<tr>
					<th scope="row"><label for="zst_welcome_es">Welcome message (Spanish)</label></th>
					<td><textarea id="zst_welcome_es" name="welcome_es" rows="3" class="large-text"><?php echo esc_textarea( $s['welcome_es'] ); ?></textarea>
					<p class="description">Shown when a student switches the chat to Español.</p></td>
				</tr>
			</table>

			<h2>Linking to ZornScience pages</h2>
			<table class="form-table" role="presentation">
				<tr>
					<th scope="row">Suggest site pages</th>
					<td><label><input type="checkbox" name="link_pages" value="1" <?php checked( $s['link_pages'], 1 ); ?>> Let the tutor link students to relevant lessons and resources on this site</label>
					<p class="description">The tutor gets a list of your published pages and posts (titles and links only). The list updates automatically when you publish or edit content. Currently listed: <?php echo esc_html( number_format_i18n( count( zst_site_entries() ) ) ); ?> items.</p></td>
				</tr>
				<tr>
					<th scope="row"><label for="zst_exclude">Leave out</label></th>
					<td><input type="text" id="zst_exclude" name="exclude_slugs" value="<?php echo esc_attr( $s['exclude_slugs'] ); ?>" class="regular-text" placeholder="contact, privacy-policy">
					<p class="description">Optional. Page or post slugs (the last part of the URL) the tutor should never link to, separated by commas. The tutor page itself is always left out.</p></td>
				</tr>
			</table>

			<h2>Tutor instructions (system prompt)</h2>
			<p>These are the hidden instructions the tutor follows. Edit carefully, and test after changes.</p>
			<textarea name="system_prompt" rows="24" class="large-text code"><?php echo esc_textarea( $s['system_prompt'] ); ?></textarea>
			<p><label><input type="checkbox" name="reset_prompt" value="1"> Restore the built-in prompt</label></p>

			<h2>Maintenance</h2>
			<p><label><input type="checkbox" name="reset_stats" value="1"> Reset usage numbers</label></p>

			<?php submit_button( 'Save settings' ); ?>
		</form>

		<form method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>">
			<input type="hidden" name="action" value="zst_test_connection">
			<?php wp_nonce_field( 'zst_test_connection' ); ?>
			<?php submit_button( 'Test connection', 'secondary', 'submit', false, $has_key ? array() : array( 'disabled' => 'disabled' ) ); ?>
			<span class="description">&nbsp;Sends one short test question to Claude using the saved key.</span>
		</form>
	</div>
	<?php
}

/* -------------------------------------------------------------------------
 * Language (English and Spanish)
 * ---------------------------------------------------------------------- */

/**
 * Gets or sets the language for the current chat request.
 */
function zst_lang( $set = null ) {
	static $lang = 'en';
	if ( null !== $set ) {
		$lang = ( 'es' === $set ) ? 'es' : 'en';
	}
	return $lang;
}

/**
 * Translates a visitor-facing message when the chat is in Spanish.
 */
function zst_t( $text ) {
	if ( 'es' !== zst_lang() ) {
		return $text;
	}
	static $es = array(
		'The tutor has helped a lot of students today and is resting until tomorrow. Try again then!' => 'El tutor ha ayudado a muchos estudiantes hoy y descansa hasta mañana. ¡Vuelve a intentarlo entonces!',
		'You\'ve reached the limit for this hour. Take a few minutes to try the next step on your own, then come back. You\'ve got this!' => 'Llegaste al límite de esta hora. Tómate unos minutos para intentar el siguiente paso por tu cuenta y luego regresa. ¡Tú puedes!',
		'You\'ve reached today\'s limit. Come back tomorrow, and keep practicing in the meantime!' => 'Llegaste al límite de hoy. Regresa mañana y sigue practicando mientras tanto.',
		'That photo could not be read. Please try another one.' => 'No se pudo leer esa foto. Prueba con otra.',
		'Photos are not available right now. Please type your question instead.' => 'Las fotos no están disponibles por ahora. Escribe tu pregunta, por favor.',
		'That photo is too large. Please try a smaller one.' => 'Esa foto es demasiado grande. Prueba con una más pequeña.',
		'Please upload a JPG, PNG, or WebP image.' => 'Sube una imagen JPG, PNG o WebP.',
		'That photo size is not supported. Please try another one.' => 'Ese tamaño de foto no es compatible. Prueba con otra.',
		'I can\'t help with that one. Let\'s get back to chemistry, physics, or biology. What are you working on?' => 'No puedo ayudarte con eso. Volvamos a la química, la física o la biología. ¿En qué estás trabajando?',
		'Sorry, I lost my train of thought there. Could you ask that again, maybe in a shorter way?' => 'Perdón, perdí el hilo. ¿Me lo puedes preguntar otra vez, quizás de forma más corta?',
		'

(I ran out of room. Ask me to continue if you need the rest.)' => '

(Me quedé sin espacio. Pídeme que continúe si necesitas el resto.)',
		'Invalid conversation.' => 'Conversación no válida.',
		'Please type a question.' => 'Escribe una pregunta, por favor.',
		'The tutor is taking a break right now. Please check back later.' => 'El tutor está tomando un descanso. Vuelve más tarde, por favor.',
		'This chat only works on ZornScience.org.' => 'Este chat solo funciona en ZornScience.org.',
		'Photo uploads are turned off right now. Please type out the problem instead.' => 'Subir fotos está desactivado por ahora. Escribe el problema, por favor.',
		'You\'ve used today\'s photo uploads. You can still type out the problem and I\'ll help!' => 'Ya usaste las fotos de hoy. Todavía puedes escribir el problema y te ayudo.',
		'The tutor is very busy right now. Please wait a moment and try again.' => 'El tutor está muy ocupado ahora. Espera un momento e inténtalo de nuevo.',
		'Something went wrong on my end. Please try again in a minute.' => 'Algo salió mal de mi lado. Inténtalo de nuevo en un minuto.',
		'That message is too long. Please keep it under %d characters.' => 'Ese mensaje es demasiado largo. Escribe menos de %d caracteres, por favor.',
		'Please answer the age question to use the chat.' => 'Responde la pregunta sobre tu edad para usar el chat.',
		'Please choose one of the options.' => 'Elige una de las opciones, por favor.',
		'Too many tries for now. Please wait a while and try again.' => 'Demasiados intentos por ahora. Espera un rato e inténtalo de nuevo.',
	);
	return isset( $es[ $text ] ) ? $es[ $text ] : $text;
}

/**
 * Language instructions added to the tutor prompt for each request.
 */
function zst_language_instruction( $lang ) {
	if ( 'es' === $lang ) {
		return "\n\nLANGUAGE\nThe student switched the chat to Spanish. Reply in natural, friendly Spanish, the kind a bilingual tutor in a US high school would use (neutral Latin American Spanish, using tú). Keep the same personality and tutoring rules. Use standard chemical symbols, formulas, and SI units. The first time a key term comes up, you may add the English term in parentheses, for example \"reactivo limitante (limiting reactant)\", since many students take the class in English. Do this only for science terms, never for everyday words or school roles: write \"consejero escolar\" or \"orientador\" and never \"school counselor\" or any other English phrase for a person or place. If the student writes to you in English anyway, it's fine to answer in English.\n\nFor Biology, use Mexican Spanish science terms: célula, fotosíntesis, respiración celular, ADN, ARN, herencia, selección natural, ecosistema, población, comunidad, biodiversidad, mitosis, meiosis, cromosoma, gen, alelo, cuadro de Punnett, homeostasis, enzima, proteína. Write the accents correctly, and add the English term in parentheses the first time a key term comes up, for example \"fotosíntesis (photosynthesis)\".";
	}
	return "\n\nLANGUAGE\nReply in English. If the student writes to you in another language, such as Spanish, reply in that language instead.";
}

/* -------------------------------------------------------------------------
 * Usage stats
 * ---------------------------------------------------------------------- */

function zst_empty_row() {
	return array( 'msgs' => 0, 'in' => 0, 'out' => 0, 'blocked' => 0, 'cr' => 0, 'cw' => 0, 'ref' => 0 );
}

function zst_get_stats() {
	$raw   = get_option( ZST_STATS_OPTION, array() );
	$raw   = is_array( $raw ) ? $raw : array();
	$today = current_time( 'Y-m-d' );
	$month = current_time( 'Y-m' );

	$stats = array(
		'today' => ( isset( $raw['today_key'], $raw['today'] ) && $raw['today_key'] === $today ) ? $raw['today'] : zst_empty_row(),
		'month' => ( isset( $raw['month_key'], $raw['month'] ) && $raw['month_key'] === $month ) ? $raw['month'] : zst_empty_row(),
		'total' => isset( $raw['total'] ) ? $raw['total'] : zst_empty_row(),
	);
	foreach ( $stats as $k => $row ) {
		$stats[ $k ] = wp_parse_args( $row, zst_empty_row() );
	}
	return $stats;
}

function zst_record_stats( $in_tokens, $out_tokens, $blocked = false, $cache_read = 0, $cache_write = 0, $refused = false ) {
	$stats = zst_get_stats();
	foreach ( array( 'today', 'month', 'total' ) as $k ) {
		if ( $blocked ) {
			$stats[ $k ]['blocked']++;
		} else {
			$stats[ $k ]['msgs']++;
			$stats[ $k ]['in']  += (int) $in_tokens;
			$stats[ $k ]['out'] += (int) $out_tokens;
			$stats[ $k ]['cr']  += (int) $cache_read;
			$stats[ $k ]['cw']  += (int) $cache_write;
			if ( $refused ) {
				$stats[ $k ]['ref']++;
			}
		}
	}
	update_option(
		ZST_STATS_OPTION,
		array(
			'today_key' => current_time( 'Y-m-d' ),
			'today'     => $stats['today'],
			'month_key' => current_time( 'Y-m' ),
			'month'     => $stats['month'],
			'total'     => $stats['total'],
		),
		false
	);
}

/* -------------------------------------------------------------------------
 * Rate limiting
 * ---------------------------------------------------------------------- */

function zst_visitor_id( $ymd = null ) {
	$ip = isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : 'unknown';
	if ( null === $ymd ) {
		$ymd = gmdate( 'Ymd' );
	}
	// Salted hash that changes every day (UTC), so counters from different days
	// cannot be linked to each other. The raw IP is never stored.
	return substr( hash_hmac( 'sha256', $ip . '|' . $ymd, wp_salt( 'auth' ) ), 0, 20 );
}

/**
 * The opaque ID sent to Anthropic as metadata.user_id, so Anthropic can act on one
 * abusive visitor without blocking the whole site. It is a second hash of the
 * daily visitor hash, so it changes every UTC day, cannot be linked from one day
 * to the next, and is not the key used for the local counters. The IP address,
 * name and every other detail stay out of it. Returns '' when no ID can be made.
 */
function zst_anthropic_user_id( $ymd = null ) {
	if ( ! isset( $_SERVER['REMOTE_ADDR'] ) || '' === $_SERVER['REMOTE_ADDR'] ) {
		return '';
	}
	return substr( hash_hmac( 'sha256', 'anthropic-user|' . zst_visitor_id( $ymd ), wp_salt( 'auth' ) ), 0, 32 );
}

/**
 * Builds the JSON body for the Messages API.
 */
function zst_build_request_body( $messages, $settings ) {
	// Haiku 5.5 rejects non-default sampling parameters and assistant prefill,
	// so the request sends only the essentials and always ends on a user turn.
	// Prompt caching: the long, unchanging part (tutor instructions plus the
	// site page list) is marked for caching so repeat requests read it at a
	// tenth of the price. The top-level cache_control also caches the growing
	// conversation. The short language note comes after the cached part.
	$system = array(
		array(
			'type'          => 'text',
			'text'          => $settings['system_prompt'],
			'cache_control' => array( 'type' => 'ephemeral' ),
		),
	);
	if ( ! empty( $settings['system_extra'] ) ) {
		$system[] = array(
			'type' => 'text',
			'text' => $settings['system_extra'],
		);
	}
	$body = array(
		'model'         => $settings['model'],
		'max_tokens'    => (int) $settings['max_tokens'],
		'system'        => $system,
		'messages'      => $messages,
		'cache_control' => array( 'type' => 'ephemeral' ),
	);
	$uid = zst_anthropic_user_id();
	if ( '' !== $uid ) {
		$body['metadata'] = array( 'user_id' => $uid );
	}
	return $body;
}

/**
 * Reads a counter. Uses the shared object cache when the site has one, otherwise a transient.
 */
function zst_counter_get( $key ) {
	if ( wp_using_ext_object_cache() ) {
		return (int) wp_cache_get( $key, 'zst' );
	}
	return (int) get_transient( $key );
}

/**
 * Adds $delta to a counter and returns the new value. With a shared object cache
 * the increment is atomic, so parallel requests cannot all slip under a limit.
 * Without one it falls back to a transient, which is close but not atomic.
 */
function zst_counter_add( $key, $delta, $ttl ) {
	if ( wp_using_ext_object_cache() ) {
		wp_cache_add( $key, 0, 'zst', $ttl );
		$n = ( $delta >= 0 ) ? wp_cache_incr( $key, $delta, 'zst' ) : wp_cache_decr( $key, -$delta, 'zst' );
		if ( false === $n ) {
			$n = max( 0, (int) wp_cache_get( $key, 'zst' ) + $delta );
			wp_cache_set( $key, $n, 'zst', $ttl );
		}
		return (int) $n;
	}
	$n = max( 0, (int) get_transient( $key ) + $delta );
	set_transient( $key, $n, $ttl );
	return $n;
}

/**
 * Returns an array of counter keys with their limits and lifetimes.
 */
function zst_limit_buckets( $settings ) {
	$vid = zst_visitor_id();
	return array(
		array( 'key' => 'zst_h_' . $vid . '_' . gmdate( 'YmdH' ), 'limit' => (int) $settings['per_visitor_hour'], 'ttl' => HOUR_IN_SECONDS, 'msg' => 'hour' ),
		array( 'key' => 'zst_d_' . $vid . '_' . gmdate( 'Ymd' ), 'limit' => (int) $settings['per_visitor_day'], 'ttl' => DAY_IN_SECONDS, 'msg' => 'day' ),
		array( 'key' => 'zst_site_' . gmdate( 'Ymd' ), 'limit' => (int) $settings['site_daily_cap'], 'ttl' => DAY_IN_SECONDS, 'msg' => 'site' ),
	);
}

/**
 * Emails the site admin when the site-wide daily cap is near or reached.
 * Counts only. Sends at most once per level per UTC day.
 *
 * @param int    $count Messages counted today.
 * @param int    $cap   The site-wide cap.
 * @param string $level 'near' or 'reached'.
 */
function zst_maybe_send_cap_alert( $count, $cap, $level, $settings ) {
	if ( empty( $settings['cap_alert'] ) || $cap < 1 ) {
		return false;
	}
	$today = gmdate( 'Ymd' );
	$sent  = get_option( 'zst_cap_alerts', array() );
	if ( ! is_array( $sent ) ) {
		$sent = array();
	}
	if ( isset( $sent[ $level ] ) && $sent[ $level ] === $today ) {
		return false;
	}
	// Mark first so a burst of requests sends one email.
	$sent[ $level ] = $today;
	update_option( 'zst_cap_alerts', $sent, false );

	$to = get_option( 'admin_email' );
	if ( ! is_email( $to ) ) {
		return false;
	}
	$site = wp_specialchars_decode( get_option( 'blogname' ), ENT_QUOTES );
	if ( 'reached' === $level ) {
		$subject = sprintf( '[%s] Tutor daily cap reached', $site );
		$body    = sprintf( "The tutor reached its site-wide daily cap of %d messages. It will tell students it is resting until tomorrow, and the count resets at midnight UTC.\n\n", $cap );
	} else {
		$subject = sprintf( '[%s] Tutor daily cap is near', $site );
		$body    = sprintf( "The tutor has used %d of its %d site-wide messages today (%d%%). At the cap, students see a message that it is resting until tomorrow.\n\n", $count, $cap, (int) round( 100 * $count / $cap ) );
	}
	$body .= "If this looks like normal classroom use, you can raise the cap under Settings, ZornScience Tutor. If it looks like a script, lower the per-visitor limits or pause the tutor there.\n\nThis email has counts only. The tutor does not save student messages.\n";
	return wp_mail( $to, $subject, $body );
}

/**
 * Checks today's site-wide count against the alert thresholds.
 */
function zst_check_cap_alerts( $count, $settings ) {
	$cap = (int) $settings['site_daily_cap'];
	if ( empty( $settings['cap_alert'] ) || $cap < 1 ) {
		return;
	}
	if ( $count >= $cap ) {
		zst_maybe_send_cap_alert( $count, $cap, 'reached', $settings );
		return;
	}
	$near = max( 1, (int) ceil( $cap * (int) $settings['cap_alert_percent'] / 100 ) );
	if ( $count >= $near ) {
		zst_maybe_send_cap_alert( $count, $cap, 'near', $settings );
	}
}

function zst_limit_error( $bucket ) {
	if ( 'site' === $bucket['msg'] ) {
		$text = zst_t( "The tutor has helped a lot of students today and is resting until tomorrow. Try again then!" );
	} elseif ( 'hour' === $bucket['msg'] ) {
		$text = zst_t( "You've reached the limit for this hour. Take a few minutes to try the next step on your own, then come back. You've got this!" );
	} else {
		$text = zst_t( "You've reached today's limit. Come back tomorrow, and keep practicing in the meantime!" );
	}
	return new WP_Error( 'zst_limited', $text, array( 'status' => 429 ) );
}

/**
 * Checks limits and, if allowed, reserves one message. Returns true or a WP_Error.
 * Counters are incremented first and checked after, so two requests at the
 * same moment cannot both use the last message.
 */
function zst_reserve_message( $settings ) {
	$buckets = zst_limit_buckets( $settings );
	foreach ( $buckets as $b ) {
		if ( zst_counter_get( $b['key'] ) >= $b['limit'] ) {
			if ( 'site' === $b['msg'] ) {
				zst_check_cap_alerts( zst_counter_get( $b['key'] ), $settings );
			}
			return zst_limit_error( $b );
		}
	}
	$done = array();
	foreach ( $buckets as $b ) {
		$n      = zst_counter_add( $b['key'], 1, $b['ttl'] );
		$done[] = $b;
		if ( 'site' === $b['msg'] ) {
			zst_check_cap_alerts( $n, $settings );
		}
		if ( $n > $b['limit'] ) {
			foreach ( $done as $d ) {
				zst_counter_add( $d['key'], -1, $d['ttl'] );
			}
			return zst_limit_error( $b );
		}
	}
	return true;
}

/**
 * Gives back a reserved message when the API call fails, so students are not penalized.
 */
function zst_release_message( $settings ) {
	foreach ( zst_limit_buckets( $settings ) as $b ) {
		zst_counter_add( $b['key'], -1, $b['ttl'] );
	}
}

function zst_image_bucket( $settings ) {
	return array(
		'key'   => 'zst_img_' . zst_visitor_id() . '_' . gmdate( 'Ymd' ),
		'limit' => (int) $settings['images_per_day'],
		'ttl'   => DAY_IN_SECONDS,
	);
}

/**
 * Re-saves an image as a plain JPEG on a white background. This drops metadata
 * (such as GPS location tags) and anything hidden after the image data.
 * Returns the JPEG bytes, false if the image cannot be decoded, or null when
 * the GD library is missing (the caller then keeps the checked original).
 */
function zst_reencode_image( $bin ) {
	if ( ! function_exists( 'imagecreatefromstring' ) || ! function_exists( 'imagejpeg' ) ) {
		return null;
	}
	$src = @imagecreatefromstring( $bin ); // phpcs:ignore
	if ( ! $src ) {
		return false;
	}
	$w   = imagesx( $src );
	$h   = imagesy( $src );
	$dst = imagecreatetruecolor( $w, $h );
	imagefilledrectangle( $dst, 0, 0, $w, $h, imagecolorallocate( $dst, 255, 255, 255 ) );
	imagecopy( $dst, $src, 0, 0, 0, 0, $w, $h );
	ob_start();
	$ok  = imagejpeg( $dst, null, 85 );
	$out = ob_get_clean();
	imagedestroy( $src );
	imagedestroy( $dst );
	return ( $ok && is_string( $out ) && '' !== $out ) ? $out : false;
}

/**
 * Validates an uploaded image. Returns array( media_type, data ) or WP_Error.
 * Checks the real file content (not the name or the type the browser claims),
 * limits its size, and re-saves it as a JPEG.
 */
function zst_validate_image( $image ) {
	if ( ! is_array( $image ) || empty( $image['data'] ) || ! is_string( $image['data'] ) ) {
		return new WP_Error( 'zst_img', zst_t( 'That photo could not be read. Please try another one.' ) );
	}
	$allowed = array( 'image/jpeg', 'image/png', 'image/webp', 'image/gif' );
	$data    = preg_replace( '/^data:[^,]*,/', '', $image['data'] );
	if ( strlen( $data ) > 3000000 ) {
		return new WP_Error( 'zst_img', zst_t( 'That photo is too large. Please try a smaller one.' ) );
	}
	$bin = base64_decode( $data, true );
	if ( false === $bin ) {
		return new WP_Error( 'zst_img', zst_t( 'That photo could not be read. Please try another one.' ) );
	}
	$info = @getimagesizefromstring( $bin ); // phpcs:ignore
	if ( ! $info || empty( $info['mime'] ) || ! in_array( $info['mime'], $allowed, true ) ) {
		return new WP_Error( 'zst_img', zst_t( 'Please upload a JPG, PNG, or WebP image.' ) );
	}
	if ( $info[0] < 10 || $info[1] < 10 || $info[0] > ZST_MAX_IMAGE_EDGE || $info[1] > ZST_MAX_IMAGE_EDGE || $info[0] * $info[1] > ZST_MAX_IMAGE_PIXELS ) {
		return new WP_Error( 'zst_img', zst_t( 'That photo size is not supported. Please try another one.' ) );
	}
	$clean = zst_reencode_image( $bin );
	if ( false === $clean ) {
		return new WP_Error( 'zst_img', zst_t( 'That photo could not be read. Please try another one.' ) );
	}
	if ( null === $clean ) {
		// Without the GD library the photo cannot be cleaned, so it is not sent. The original could carry
		// location tags or other hidden data.
		return new WP_Error( 'zst_img', zst_t( 'Photos are not available right now. Please type your question instead.' ) );
	}
	return array(
		'media_type' => 'image/jpeg',
		'data'       => base64_encode( $clean ),
	);
}

/* -------------------------------------------------------------------------
 * Claude API
 * ---------------------------------------------------------------------- */

/**
 * Calls the Messages API. Returns array( text, in, out, stop ) or WP_Error.
 */
function zst_call_claude( $messages, $settings ) {
	$key = zst_api_key();
	if ( '' === $key ) {
		return new WP_Error( 'zst_no_key', 'No API key saved.' );
	}

	$body = zst_build_request_body( $messages, $settings );

	$response = wp_remote_post(
		ZST_API_URL,
		array(
			'timeout' => 60,
			'headers' => array(
				'x-api-key'         => $key,
				'anthropic-version' => '2023-06-01',
				'content-type'      => 'application/json',
			),
			'body'    => wp_json_encode( $body ),
		)
	);

	if ( is_wp_error( $response ) ) {
		return new WP_Error( 'zst_http', 'Could not reach Claude: ' . $response->get_error_message() );
	}

	$code = (int) wp_remote_retrieve_response_code( $response );
	$data = json_decode( wp_remote_retrieve_body( $response ), true );

	if ( 200 !== $code ) {
		$detail = isset( $data['error']['message'] ) ? $data['error']['message'] : 'HTTP ' . $code;
		return new WP_Error( 'zst_api', $detail, array( 'http' => $code ) );
	}

	// Pick text blocks by type. Responses may begin with thinking blocks.
	$text = '';
	if ( isset( $data['content'] ) && is_array( $data['content'] ) ) {
		foreach ( $data['content'] as $block ) {
			if ( isset( $block['type'] ) && 'text' === $block['type'] && isset( $block['text'] ) ) {
				$text .= $block['text'];
			}
		}
	}

	$stop = isset( $data['stop_reason'] ) ? $data['stop_reason'] : '';
	$in   = isset( $data['usage']['input_tokens'] ) ? (int) $data['usage']['input_tokens'] : 0;
	$out  = isset( $data['usage']['output_tokens'] ) ? (int) $data['usage']['output_tokens'] : 0;
	$cr   = isset( $data['usage']['cache_read_input_tokens'] ) ? (int) $data['usage']['cache_read_input_tokens'] : 0;
	$cw   = isset( $data['usage']['cache_creation_input_tokens'] ) ? (int) $data['usage']['cache_creation_input_tokens'] : 0;

	if ( 'refusal' === $stop || '' === trim( $text ) ) {
		$text = ( 'refusal' === $stop )
			? zst_t( "I can't help with that one. Let's get back to chemistry, physics, or biology. What are you working on?" )
			: zst_t( "Sorry, I lost my train of thought there. Could you ask that again, maybe in a shorter way?" );
	} elseif ( 'max_tokens' === $stop ) {
		$text .= zst_t( "\n\n(I ran out of room. Ask me to continue if you need the rest.)" );
	}

	return array(
		'text' => trim( $text ),
		'in'   => $in,
		'out'  => $out,
		'cr'   => $cr,
		'cw'   => $cw,
		'stop' => $stop,
	);
}

/* -------------------------------------------------------------------------
 * ZornScience page list (so the tutor can link to lessons)
 * ---------------------------------------------------------------------- */

/* -------------------------------------------------------------------------
 * Lesson context (1.9.9)
 * A lesson page's Tutor link carries ?lesson=/the/lesson/path/ so the student does not have to say which unit
 * they are on. The path is a public page address. The server uses it only if it matches a published page in the
 * tutor's page list, and the model sees only that page's own title and link, never the text the visitor sent.
 * ---------------------------------------------------------------------- */

/** The note added to the model's request for a lesson link, or '' when the path is not a published page. */
function zst_lesson_note( $raw ) {
	$lesson = zst_proto_lesson( $raw );
	if ( ! $lesson ) {
		return '';
	}
	return "\n\nLESSON CONTEXT\nThe student opened the tutor from this ZornScience page: " . $lesson['label'] . ' (' . $lesson['url'] . '). '
		. 'Assume the question is about this lesson unless the student says otherwise, and do not ask which unit or lesson they are on. The page list and link rules are unchanged.';
}

/** Site paths whose pages pass their address on in the Tutor link. */
function zst_lesson_link_prefixes() {
	return apply_filters( 'zst_lesson_link_prefixes', array( '/science/', '/es/science/', '/teaching/virtual-labs/', '/es/teaching/virtual-labs/' ) );
}

/**
 * On a lesson page, adds ?lesson=<this page's path> to every link to /tutor/ or /es/tutor/ (the header button, the
 * menu, the footer). Nothing else is added: the path is the page's own public address, set by the server.
 */
function zst_lesson_link_script() {
	if ( is_admin() || ! is_singular( 'page' ) ) {
		return;
	}
	$s = zst_get_settings();
	if ( empty( $s['lesson_context'] ) || empty( $s['enabled'] ) ) {
		return;
	}
	$path = (string) wp_parse_url( get_permalink(), PHP_URL_PATH );
	$path = trailingslashit( strtolower( $path ) );
	if ( ! preg_match( '#^/[a-z0-9/_-]*$#', $path ) || strlen( $path ) > 200 ) {
		return;
	}
	$ok = false;
	foreach ( zst_lesson_link_prefixes() as $prefix ) {
		if ( 0 === strpos( $path, $prefix ) ) {
			$ok = true;
			break;
		}
	}
	if ( ! $ok ) {
		return;
	}
	echo "<script>(function(){var p=" . wp_json_encode( $path ) . ";var a=document.querySelectorAll('a[href]');for(var i=0;i<a.length;i++){var u;try{u=new URL(a[i].getAttribute('href'),location.href);}catch(e){continue;}if(u.host!==location.host||!/^(\\/es)?\\/tutor\\/?$/.test(u.pathname)||u.search)continue;u.searchParams.set('lesson',p);a[i].setAttribute('href',u.pathname+u.search);}})();</script>\n"; // phpcs:ignore WordPress.Security.EscapeOutput
}
add_action( 'wp_footer', 'zst_lesson_link_script', 99 );

/**
 * One page-list entry (label and link) for a published page or post, or null when the page is left out: excluded
 * slugs and the tutor page itself.
 */
function zst_site_entry_for_post( $item, $exclude ) {
	if ( in_array( strtolower( $item->post_name ), $exclude, true ) ) {
		return null;
	}
	if ( false !== strpos( (string) $item->post_content, '[zornscience_tutor' ) ) {
		return null; // The tutor page itself.
	}
	$title = trim( wp_strip_all_tags( get_the_title( $item ) ) );
	if ( '' === $title ) {
		return null;
	}
	$trail = array();
	if ( 'page' === $item->post_type ) {
		foreach ( array_reverse( get_post_ancestors( $item ) ) as $ancestor_id ) {
			$trail[] = trim( wp_strip_all_tags( get_the_title( $ancestor_id ) ) );
		}
	} else {
		$trail[] = 'Lab Notes';
	}
	$trail[] = $title;
	return array(
		'label' => implode( ' > ', array_filter( $trail ) ),
		'url'   => get_permalink( $item ),
	);
}

/**
 * Published pages and posts the tutor may link to, as arrays of
 * ( label, url ). Cached until content changes.
 */
function zst_site_entries() {
	$cached = get_transient( 'zst_site_catalog' );
	if ( is_array( $cached ) ) {
		return $cached;
	}

	$settings = zst_get_settings();
	$exclude  = array_filter( array_map( 'trim', explode( ',', strtolower( (string) $settings['exclude_slugs'] ) ) ) );
	$entries  = array();

	$items = get_posts(
		array(
			'post_type'        => array( 'page', 'post' ),
			'post_status'      => 'publish',
			'posts_per_page'   => 600,
			'orderby'          => 'menu_order title',
			'order'            => 'ASC',
			'has_password'     => false,
			'suppress_filters' => false,
		)
	);

	foreach ( $items as $item ) {
		$entry = zst_site_entry_for_post( $item, $exclude );
		if ( $entry ) {
			$entries[] = $entry;
		}
	}

	usort(
		$entries,
		function ( $a, $b ) {
			return strnatcasecmp( $a['label'], $b['label'] );
		}
	);

	set_transient( 'zst_site_catalog', $entries, DAY_IN_SECONDS );
	return $entries;
}

/**
 * Rebuild the list whenever a page or post is published, edited, or removed.
 */
function zst_clear_site_catalog( $post_id = 0 ) {
	$type = $post_id ? get_post_type( $post_id ) : '';
	if ( ! $post_id || in_array( $type, array( 'page', 'post' ), true ) ) {
		delete_transient( 'zst_site_catalog' );
	}
}
add_action( 'save_post', 'zst_clear_site_catalog' );
add_action( 'deleted_post', 'zst_clear_site_catalog' );
add_action( 'trashed_post', 'zst_clear_site_catalog' );

/**
 * The page list section added to the tutor's instructions.
 */
function zst_site_prompt( $settings ) {
	if ( empty( $settings['link_pages'] ) ) {
		return '';
	}
	$entries = zst_site_entries();
	if ( empty( $entries ) ) {
		return '';
	}
	$lines = array();
	foreach ( $entries as $e ) {
		$lines[] = '- ' . $e['label'] . ' | ' . $e['url'];
	}
	return "\n\nZORNSCIENCE.ORG PAGES\n"
		. "Below is every lesson and resource on ZornScience.org (title path | link). When a student is learning or reviewing a concept, or is stuck on an idea rather than a single arithmetic step, you can point them to the one or two most relevant pages as a markdown link, for example [Dimensional Analysis](https://zornscience.org/science/quantitative-skills/units/dimensional-analysis/).\n"
		. "- Work the link in naturally, like a tutor saying \"this lesson has worked examples on exactly this\". It usually fits best right after your guiding question or when wrapping up a topic.\n"
		. "- Only link when it truly helps. Most replies should have no link, and never more than two.\n"
		. "- Use URLs exactly as written in this list. Never make up, shorten, or change a URL, and never link to any other website.\n"
		. "- If nothing in the list fits the question, don't link anything.\n"
		. "- The pages are in English. When chatting in Spanish, keep the page title in English and mention the page is in English.\n"
		. "- Linking to a lesson never replaces tutoring. Keep guiding the student with questions.\n\n"
		. implode( "\n", $lines );
}

/**
 * Keeps only links that point to pages in the list. Any other link is
 * turned back into plain text.
 */
function zst_filter_links( $text, $settings ) {
	$allowed = array();
	foreach ( zst_site_entries() as $e ) {
		$allowed[ untrailingslashit( strtolower( $e['url'] ) ) ] = true;
	}
	$link_ok = ! empty( $settings['link_pages'] );
	return preg_replace_callback(
		'/\[([^\]\n]{1,200})\]\(\s*<?(https?:\/\/[^\s)>]+)>?\s*\)/i',
		function ( $m ) use ( $allowed, $link_ok ) {
			$key = untrailingslashit( strtolower( $m[2] ) );
			if ( $link_ok && isset( $allowed[ $key ] ) ) {
				return $m[0];
			}
			return $m[1];
		},
		$text
	);
}

/* -------------------------------------------------------------------------
 * REST endpoint
 * ---------------------------------------------------------------------- */

add_action( 'rest_api_init', 'zst_register_routes' );
function zst_register_routes() {
	register_rest_route(
		'zst/v1',
		'/chat',
		array(
			'methods'             => 'POST',
			'callback'            => 'zst_rest_chat',
			'permission_callback' => '__return_true', // Public by design; protected by origin check, the age pass and rate limits.
		)
	);
	register_rest_route(
		'zst/v1',
		'/age',
		array(
			'methods'             => 'POST',
			'callback'            => 'zst_rest_age',
			'permission_callback' => '__return_true', // Public by design; protected by origin check and rate limits.
		)
	);
}

/**
 * Only accept requests coming from this site's own pages.
 */
function zst_origin_ok( WP_REST_Request $request ) {
	$site_host = wp_parse_url( home_url(), PHP_URL_HOST );
	$source    = $request->get_header( 'origin' );
	if ( empty( $source ) ) {
		$source = $request->get_header( 'referer' );
	}
	if ( empty( $source ) ) {
		return false;
	}
	$host = wp_parse_url( $source, PHP_URL_HOST );
	if ( ! $host || ! $site_host ) {
		return false;
	}
	$strip = function ( $h ) {
		return preg_replace( '/^www\./i', '', strtolower( $h ) );
	};
	return $strip( $host ) === $strip( $site_host );
}

/**
 * Signature for a tutor reply. The browser sends earlier replies back with each
 * question, so the server signs each reply and only accepts earlier "tutor"
 * turns that carry a valid signature. This stops a caller from writing fake
 * tutor turns to talk the model out of its rules.
 */
function zst_sign_reply( $text ) {
	return substr( hash_hmac( 'sha256', 'zst_reply|' . (string) $text, wp_salt( 'nonce' ) ), 0, 32 );
}

function zst_reply_sig_ok( $m ) {
	return isset( $m['sig'] ) && is_string( $m['sig'] ) && hash_equals( zst_sign_reply( $m['content'] ), $m['sig'] );
}

/* -------------------------------------------------------------------------
 * Age screen
 *
 * The visitor picks an age range. The server checks it once and keeps nothing:
 * no option, transient, log or counter holds the answer. For 13 to 17 and 18 or
 * older it returns a signed pass that the browser keeps for about 24 hours and
 * sends with each chat request. The pass says only "allowed until this time".
 * It does not say which range was picked and is not tied to the visitor.
 * ---------------------------------------------------------------------- */

/** The answers the screen offers, and whether each one opens the chat. */
function zst_age_answers() {
	return array(
		'under-13'  => false,
		'13-17'     => true,
		'18-plus'   => true,
		'no-answer' => false,
	);
}

function zst_age_sig( $exp, $nonce ) {
	return hash_hmac( 'sha256', 'zst_age|1|' . $exp . '|' . $nonce, wp_salt( 'auth' ) );
}

/** A new pass: "1.<expiry, Unix seconds>.<random>.<signature>". */
function zst_age_token_make( $now = null ) {
	$now   = null === $now ? time() : (int) $now;
	$exp   = $now + ZST_AGE_TTL;
	$nonce = bin2hex( random_bytes( 8 ) );
	return '1.' . $exp . '.' . $nonce . '.' . zst_age_sig( $exp, $nonce );
}

/**
 * True when $token is a pass this site signed and it has not run out. A pass
 * that claims to last longer than ZST_AGE_TTL (plus five minutes for clock
 * differences) is refused even with a valid signature.
 */
function zst_age_token_ok( $token, $now = null ) {
	if ( ! is_string( $token ) || strlen( $token ) > 200 ) {
		return false;
	}
	if ( ! preg_match( '/^1\.(\d{1,12})\.([0-9a-f]{16})\.([0-9a-f]{64})\z/', $token, $m ) ) {
		return false;
	}
	$now = null === $now ? time() : (int) $now;
	$exp = (int) $m[1];
	if ( $exp <= $now || $exp > $now + ZST_AGE_TTL + 300 ) {
		return false;
	}
	return hash_equals( zst_age_sig( $m[1], $m[2] ), $m[3] );
}

/**
 * Counts one age screen answer for this visitor, whatever the answer was, and
 * returns true or a WP_Error when the limit is reached. Keys use the salted
 * daily IP hash, so the plain address is never stored.
 */
function zst_reserve_age_attempt() {
	$vid     = zst_visitor_id();
	$buckets = array(
		array( 'key' => 'zst_ah_' . $vid . '_' . gmdate( 'YmdH' ), 'limit' => (int) ZST_AGE_PER_HOUR, 'ttl' => 3600 ),
		array( 'key' => 'zst_ad_' . $vid . '_' . gmdate( 'Ymd' ), 'limit' => (int) ZST_AGE_PER_DAY, 'ttl' => 86400 ),
	);
	foreach ( $buckets as $b ) {
		if ( zst_counter_get( $b['key'] ) >= $b['limit'] ) {
			return new WP_Error( 'zst_age_limited', zst_t( 'Too many tries for now. Please wait a while and try again.' ) );
		}
	}
	$done = array();
	foreach ( $buckets as $b ) {
		$n      = zst_counter_add( $b['key'], 1, $b['ttl'] );
		$done[] = $b;
		if ( $n > $b['limit'] ) {
			foreach ( $done as $d ) {
				zst_counter_add( $d['key'], -1, $d['ttl'] );
			}
			return new WP_Error( 'zst_age_limited', zst_t( 'Too many tries for now. Please wait a while and try again.' ) );
		}
	}
	return true;
}

function zst_rest_age( WP_REST_Request $request ) {
	$settings = zst_get_settings();
	$params   = $request->get_json_params();
	if ( ! is_array( $params ) ) {
		$params = array();
	}
	zst_lang( isset( $params['lang'] ) && is_string( $params['lang'] ) ? $params['lang'] : 'en' );

	if ( empty( $settings['enabled'] ) || '' === zst_api_key() ) {
		return new WP_REST_Response( array( 'error' => zst_t( 'The tutor is taking a break right now. Please check back later.' ) ), 503 );
	}
	if ( ! zst_origin_ok( $request ) ) {
		return new WP_REST_Response( array( 'error' => zst_t( 'This chat only works on ZornScience.org.' ) ), 403 );
	}
	if ( strlen( (string) $request->get_body() ) > 2000 ) {
		return new WP_REST_Response( array( 'error' => zst_t( 'Please choose one of the options.' ) ), 400 );
	}

	// Counted before the answer is read, so every answer costs the same.
	$reserved = zst_reserve_age_attempt();
	if ( is_wp_error( $reserved ) ) {
		return new WP_REST_Response( array( 'error' => $reserved->get_error_message(), 'limited' => true ), 429 );
	}

	$answers = zst_age_answers();
	$answer  = isset( $params['answer'] ) && is_string( $params['answer'] ) ? $params['answer'] : '';
	if ( ! isset( $answers[ $answer ] ) ) {
		return new WP_REST_Response( array( 'error' => zst_t( 'Please choose one of the options.' ) ), 400 );
	}
	if ( ! $answers[ $answer ] ) {
		return new WP_REST_Response( array( 'chat' => false ), 200 );
	}
	return new WP_REST_Response(
		array(
			'chat'    => true,
			'token'   => zst_age_token_make(),
			'expires' => time() + ZST_AGE_TTL,
		),
		200
	);
}

/**
 * Cleans the conversation the browser sends: valid roles, alternating turns,
 * trimmed lengths, only the most recent messages, ending on a user turn.
 */
function zst_clean_messages( $raw, $settings ) {
	if ( ! is_array( $raw ) ) {
		return new WP_Error( 'zst_bad', zst_t( 'Invalid conversation.' ), array( 'status' => 400 ) );
	}

	$raw = array_slice( $raw, -1 * (int) $settings['history_messages'] );
	$out = array();

	foreach ( $raw as $m ) {
		if ( ! is_array( $m ) || ! isset( $m['role'], $m['content'] ) || ! is_string( $m['content'] ) ) {
			continue;
		}
		$role = ( 'assistant' === $m['role'] ) ? 'assistant' : 'user';
		if ( 'assistant' === $role && ! zst_reply_sig_ok( $m ) ) {
			continue; // Unsigned or altered tutor turn: leave it out.
		}
		$cap  = ( 'user' === $role ) ? (int) $settings['max_input_chars'] : 6000;
		$text = trim( wp_check_invalid_utf8( $m['content'] ) );
		if ( '' === $text ) {
			continue;
		}
		if ( mb_strlen( $text ) > $cap ) {
			$text = mb_substr( $text, 0, $cap );
		}
		// Merge consecutive messages from the same role so turns alternate.
		$last = count( $out ) - 1;
		if ( $last >= 0 && $out[ $last ]['role'] === $role ) {
			$out[ $last ]['content'] .= "\n\n" . $text;
		} else {
			$out[] = array( 'role' => $role, 'content' => $text );
		}
	}

	// Conversation must start and end with the student.
	while ( ! empty( $out ) && 'user' !== $out[0]['role'] ) {
		array_shift( $out );
	}
	if ( empty( $out ) || 'user' !== $out[ count( $out ) - 1 ]['role'] ) {
		return new WP_Error( 'zst_bad', zst_t( 'Please type a question.' ), array( 'status' => 400 ) );
	}

	return $out;
}

function zst_rest_chat( WP_REST_Request $request ) {
	$settings = zst_get_settings();
	$params   = $request->get_json_params();
	if ( ! is_array( $params ) ) {
		$params = array();
	}
	zst_lang( isset( $params['lang'] ) && is_string( $params['lang'] ) ? $params['lang'] : 'en' );
	$settings['system_prompt'] .= zst_site_prompt( $settings );
	$settings['system_extra']   = zst_language_instruction( zst_lang() );
	$proto                      = zst_proto_enabled();
	if ( $proto ) {
		$settings = zst_proto_settings( $settings, $params );
	} elseif ( ! empty( $settings['lesson_context'] ) ) {
		$settings['system_extra'] .= zst_lesson_note( $params['lesson'] ?? null );
	}

	if ( empty( $settings['enabled'] ) || '' === zst_api_key() ) {
		return new WP_REST_Response( array( 'error' => zst_t( 'The tutor is taking a break right now. Please check back later.' ) ), 503 );
	}

	if ( ! zst_origin_ok( $request ) ) {
		return new WP_REST_Response( array( 'error' => zst_t( 'This chat only works on ZornScience.org.' ) ), 403 );
	}

	// No valid age pass, no chat. Checked before any limit is counted or the API is called.
	if ( ! empty( $settings['age_gate'] ) && ! zst_age_token_ok( $params['eligibility'] ?? null ) ) {
		return new WP_REST_Response( array( 'error' => zst_t( 'Please answer the age question to use the chat.' ), 'needsAge' => true ), 403 );
	}

	if ( strlen( (string) $request->get_body() ) > ZST_MAX_BODY_BYTES ) {
		return new WP_REST_Response( array( 'error' => zst_t( 'That photo is too large. Please try a smaller one.' ) ), 413 );
	}
	if ( is_array( $params['messages'] ?? null ) && count( $params['messages'] ) > ZST_MAX_MESSAGES ) {
		return new WP_REST_Response( array( 'error' => zst_t( 'Invalid conversation.' ) ), 400 );
	}

	$last   = is_array( $params['messages'] ?? null ) ? end( $params['messages'] ) : null;
	if ( is_array( $last ) && isset( $last['content'] ) && is_string( $last['content'] ) && mb_strlen( $last['content'] ) > (int) $settings['max_input_chars'] ) {
		return new WP_REST_Response( array( 'error' => sprintf( zst_t( 'That message is too long. Please keep it under %d characters.' ), (int) $settings['max_input_chars'] ) ), 400 );
	}

	$messages = zst_clean_messages( $params['messages'] ?? null, $settings );
	if ( is_wp_error( $messages ) ) {
		return new WP_REST_Response( array( 'error' => $messages->get_error_message() ), 400 );
	}

	// Optional photo, attached to the newest student message only.
	$image      = null;
	$img_bucket = null;
	if ( ! empty( $params['image'] ) ) {
		if ( empty( $settings['images_enabled'] ) ) {
			return new WP_REST_Response( array( 'error' => zst_t( 'Photo uploads are turned off right now. Please type out the problem instead.' ) ), 400 );
		}
		$image = zst_validate_image( $params['image'] );
		if ( is_wp_error( $image ) ) {
			return new WP_REST_Response( array( 'error' => $image->get_error_message() ), 400 );
		}
		$img_bucket = zst_image_bucket( $settings );
		if ( zst_counter_add( $img_bucket['key'], 1, $img_bucket['ttl'] ) > $img_bucket['limit'] ) {
			zst_counter_add( $img_bucket['key'], -1, $img_bucket['ttl'] );
			return new WP_REST_Response( array( 'error' => zst_t( "You've used today's photo uploads. You can still type out the problem and I'll help!" ), 'imageLimited' => true ), 429 );
		}
	}

	$reserved = zst_reserve_message( $settings );
	if ( is_wp_error( $reserved ) ) {
		if ( $img_bucket ) {
			zst_counter_add( $img_bucket['key'], -1, $img_bucket['ttl'] );
		}
		zst_record_stats( 0, 0, true );
		return new WP_REST_Response( array( 'error' => $reserved->get_error_message(), 'limited' => true ), 429 );
	}

	if ( $image ) {
		$last                         = count( $messages ) - 1;
		$messages[ $last ]['content'] = array(
			array(
				'type'   => 'image',
				'source' => array(
					'type'       => 'base64',
					'media_type' => $image['media_type'],
					'data'       => $image['data'],
				),
			),
			array(
				'type' => 'text',
				'text' => $messages[ $last ]['content'],
			),
		);
	}

	$result = $proto ? zst_proto_call_claude( $messages, $settings, null !== $image ) : zst_call_claude( $messages, $settings );

	if ( is_wp_error( $result ) ) {
		zst_release_message( $settings );
		if ( $img_bucket ) {
			zst_counter_add( $img_bucket['key'], -1, $img_bucket['ttl'] );
		}
		$data = $result->get_error_data();
		$http = is_array( $data ) && isset( $data['http'] ) ? (int) $data['http'] : 0;
		if ( in_array( $http, array( 429, 500, 502, 503, 529 ), true ) ) {
			$msg = zst_t( 'The tutor is very busy right now. Please wait a moment and try again.' );
		} else {
			$msg = zst_t( 'Something went wrong on my end. Please try again in a minute.' );
		}
		if ( defined( 'WP_DEBUG' ) && WP_DEBUG ) {
			error_log( 'ZornScience Tutor API error: ' . $result->get_error_message() ); // phpcs:ignore
		}
		return new WP_REST_Response( array( 'error' => $msg ), 502 );
	}

	zst_record_stats( $result['in'], $result['out'], false, $result['cr'], $result['cw'], 'refusal' === $result['stop'] );
	$result['text'] = zst_filter_links( $result['text'], $settings );

	return new WP_REST_Response(
		array(
			'reply' => $result['text'],
			'sig'   => zst_sign_reply( $result['text'] ),
		),
		200
	);
}

/**
 * Every tutor response, including errors, is marked as not cacheable.
 */
add_filter( 'rest_post_dispatch', 'zst_response_headers', 10, 3 );
function zst_response_headers( $response, $server, $request ) {
	if ( $response instanceof WP_REST_Response && 0 === strpos( (string) $request->get_route(), '/zst/v1/' ) ) {
		$response->header( 'Cache-Control', 'no-store' );
		$response->header( 'X-Content-Type-Options', 'nosniff' );
	}
	return $response;
}

/* -------------------------------------------------------------------------
 * Shortcode and assets
 * ---------------------------------------------------------------------- */

// Registered on init so the shortcode works in block themes, which render page
// content before the wp_enqueue_scripts hook runs.
add_action( 'init', 'zst_register_assets' );
function zst_register_assets() {
	$katex = 'https://cdn.jsdelivr.net/npm/katex@0.19.1/dist/';
	wp_register_style( 'zst-katex', $katex . 'katex.min.css', array(), null );
	wp_register_script( 'zst-katex', $katex . 'katex.min.js', array(), null, true );
	wp_register_script( 'zst-katex-mhchem', $katex . 'contrib/mhchem.min.js', array( 'zst-katex' ), null, true );

	wp_register_style( 'zst-chat', ZST_URL . 'assets/chat.css', array(), ZST_VERSION );
	wp_register_script( 'zst-chat', ZST_URL . 'assets/chat.js', array( 'zst-katex', 'zst-katex-mhchem' ), ZST_VERSION, true );
}

/**
 * Subresource Integrity for the pinned KaTeX files on jsDelivr. If the CDN ever
 * served different code, the browser would refuse to run it (math would then
 * show as plain text instead).
 */
function zst_sri_hashes() {
	return array(
		'zst-katex'        => 'sha384-a1WQdjRj162i159OYq041X6I4K8NenkrI09LlPmiHg0YOb7CR+wJOraXwK9abpnE',
		'zst-katex-mhchem' => 'sha384-fB8BH//9nBzROkMUsu/Dr35jWHIbnKesUo9rW0hfEgw8mZGnkAyBAjKX9F98OVuo',
		'zst-katex-css'    => 'sha384-WwGtaC6ywCHxA5cstpj/3+xIZvTez8dq2IcBQaXRkenHZ7FVVq1ZROtURwfbtTlG',
	);
}

add_filter( 'script_loader_tag', 'zst_script_sri', 10, 2 );
function zst_script_sri( $tag, $handle ) {
	$h = zst_sri_hashes();
	if ( isset( $h[ $handle ] ) && false === strpos( $tag, 'integrity=' ) ) {
		$tag = str_replace( '<script ', '<script integrity="' . esc_attr( $h[ $handle ] ) . '" crossorigin="anonymous" ', $tag );
	}
	return $tag;
}

add_filter( 'style_loader_tag', 'zst_style_sri', 10, 2 );
function zst_style_sri( $tag, $handle ) {
	$h = zst_sri_hashes();
	if ( 'zst-katex' === $handle && false === strpos( $tag, 'integrity=' ) ) {
		$tag = str_replace( '<link ', '<link integrity="' . esc_attr( $h['zst-katex-css'] ) . '" crossorigin="anonymous" ', $tag );
	}
	return $tag;
}

add_shortcode( 'zornscience_tutor', 'zst_shortcode' );
function zst_shortcode( $atts ) {
	$s = zst_get_settings();

	wp_enqueue_style( 'zst-katex' );
	wp_enqueue_style( 'zst-chat' );
	wp_enqueue_script( 'zst-chat' );

	$start_es = is_array( $atts ) && isset( $atts['lang'] ) && 'es' === $atts['lang'];

	// Config goes on the element itself, which works in every theme type.
	$config = array(
		'endpoint'     => esc_url_raw( rest_url( 'zst/v1/chat' ) ),
		'botName'      => $s['bot_name'],
		'botNameEs'    => $s['bot_name_es'],
		'welcome'      => $s['welcome'],
		'welcomeEs'    => $s['welcome_es'],
		'avatar'       => $s['avatar_url'],
		'maxChars'     => (int) $s['max_input_chars'],
		'historyLimit' => (int) $s['history_messages'],
		'images'       => (bool) $s['images_enabled'],
		'voice'        => (bool) $s['voice_enabled'],
		'siteHost'     => wp_parse_url( home_url(), PHP_URL_HOST ),
		'privacyUrl'   => esc_url_raw( home_url( '/privacy/#student-privacy' ) ),
		'privacyUrlEs' => esc_url_raw( home_url( '/es/privacy/#privacidad-estudiantil' ) ),
		// [zornscience_tutor lang="es"] on the Spanish tutor page starts the widget in Spanish. A student's own
		// choice (the English / Español buttons) still wins on later visits.
		'startLang'    => $start_es ? 'es' : '',
		// Age screen ("Require age screen" in Settings). The browser keeps the pass; the server keeps nothing.
		'ageGate'      => ! empty( $s['age_gate'] ),
		'ageEndpoint'  => esc_url_raw( rest_url( 'zst/v1/age' ) ),
		'lessonsUrl'   => esc_url_raw( home_url( '/science/' ) ),
		'lessonsUrlEs' => esc_url_raw( home_url( '/es/students/' ) ),
	);
	// Lesson context (1.9.9): the browser passes ?lesson=/path/ from the tutor page's address on to the server.
	if ( zst_proto_enabled() || ! empty( $s['lesson_context'] ) ) {
		$config['lessonContext'] = true;
	}
	$gated = ! empty( $s['age_gate'] );
	static $instance = 0;
	$instance++;
	$gid = 'zst-age-' . $instance;

	ob_start();
	?>
	<div class="zst-chat<?php echo $gated ? ' zst-locked' : ''; ?>" data-zst-chat data-zst-config="<?php echo esc_attr( wp_json_encode( $config ) ); ?>">
		<div class="zst-header">
			<div class="zst-avatar" aria-hidden="true"></div>
			<div class="zst-title">
				<strong class="zst-name" data-zst-name><?php echo esc_html( $start_es && '' !== $s['bot_name_es'] ? $s['bot_name_es'] : $s['bot_name'] ); ?></strong>
				<span class="zst-sub" data-zst-i18n="sub">Here to help with chemistry, physics, and biology</span>
			</div>
			<div class="zst-controls">
			<div class="zst-lang" role="group" aria-label="Language" data-zst-langgroup>
				<button type="button" data-zst-lang="en" aria-pressed="true" lang="en">English</button>
				<button type="button" data-zst-lang="es" aria-pressed="false" lang="es">Español</button>
			</div>
			<button type="button" class="zst-icon-btn zst-speak-toggle" data-zst-speak hidden aria-pressed="false" title="Read replies aloud" aria-label="Read replies aloud"></button>
			<button type="button" class="zst-new" data-zst-new title="New chat" aria-label="New chat"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg><span class="zst-btn-text" data-zst-i18n="newChat">New chat</span></button>
			<button type="button" class="zst-icon-btn zst-fs-toggle" data-zst-fs aria-pressed="false" title="Full screen" aria-label="Full screen"></button>
			</div>
		</div>
		<div class="zst-voicebar" data-zst-voicebar hidden>
			<label for="zst-voice" data-zst-i18n="voice">Voice on this device</label>
			<select id="zst-voice" data-zst-voice></select>
		</div>
		<?php if ( $gated ) : ?>
		<div class="zst-gate" data-zst-gate>
			<form class="zst-gate-form" data-zst-gate-form novalidate>
				<fieldset aria-describedby="<?php echo esc_attr( $gid ); ?>-help">
					<legend class="zst-gate-q" data-zst-i18n="ageQuestion">How old are you?</legend>
					<p class="zst-gate-help" id="<?php echo esc_attr( $gid ); ?>-help" data-zst-i18n="ageHelp">Choose the range that fits you. Your answer is not saved on our server and is not sent to Anthropic.</p>
					<div class="zst-gate-options">
						<label><input type="radio" name="<?php echo esc_attr( $gid ); ?>" value="under-13"> <span data-zst-i18n="ageUnder13">Under 13</span></label>
						<label><input type="radio" name="<?php echo esc_attr( $gid ); ?>" value="13-17"> <span data-zst-i18n="age13to17">13 to 17</span></label>
						<label><input type="radio" name="<?php echo esc_attr( $gid ); ?>" value="18-plus"> <span data-zst-i18n="age18plus">18 or older</span></label>
						<label><input type="radio" name="<?php echo esc_attr( $gid ); ?>" value="no-answer"> <span data-zst-i18n="ageNoAnswer">Prefer not to answer</span></label>
					</div>
				</fieldset>
				<p class="zst-gate-error" id="<?php echo esc_attr( $gid ); ?>-error" data-zst-gate-error hidden></p>
				<button type="submit" class="zst-gate-go" data-zst-gate-go data-zst-i18n="ageContinue">Continue</button>
			</form>
			<div class="zst-lessons" data-zst-lessons tabindex="-1" hidden>
				<p data-zst-i18n="lessonsOnly">Thanks for answering. The tutor chat is not available here, but all the lessons and practice activities on ZornScience.org are open to you.</p>
				<a class="zst-lessons-link" data-zst-lessons-link data-zst-i18n="lessonsLink" href="<?php echo esc_url( home_url( '/science/' ) ); ?>">Go to the lessons</a>
			</div>
		</div>
		<?php endif; ?>
		<div class="zst-log" data-zst-log role="log" aria-live="polite" aria-label="Conversation with the tutor" tabindex="0"></div>
		<div class="zst-chips" data-zst-chips>
			<button type="button" data-zst-chip="I'm stuck on a stoichiometry problem. Can you help me get started?">Stuck on stoichiometry</button>
			<button type="button" data-zst-chip="Can you explain Newton's second law in simple terms?">Explain Newton's 2nd law</button>
			<button type="button" data-zst-chip="Can you help me understand how natural selection works?">How natural selection works</button>
			<button type="button" data-zst-chip="I solved a problem and want to check my work.">Check my work</button>
		</div>
		<div class="zst-preview" data-zst-preview hidden></div>
		<p class="zst-mic-status" data-zst-micstatus role="status" aria-live="polite" hidden></p>
		<p class="zst-sr" data-zst-status role="status" aria-live="polite"></p>
		<p class="zst-input-hint" data-zst-i18n="inputHint">Don't include your name or school.</p>
		<form class="zst-form" data-zst-form>
			<button type="button" class="zst-icon-btn zst-attach" data-zst-attach hidden title="Attach a photo of your work" aria-label="Attach a photo of your work"></button>
			<input type="file" accept="image/*" data-zst-file hidden>
			<label class="zst-sr" for="zst-input" data-zst-i18n="yourQuestion">Your question</label>
			<textarea id="zst-input" class="zst-input" data-zst-input rows="2" placeholder="Type your chemistry, physics, or biology question..." maxlength="<?php echo esc_attr( (int) $s['max_input_chars'] ); ?>"></textarea>
			<button type="button" class="zst-icon-btn zst-mic" data-zst-mic hidden aria-pressed="false" title="Start voice input" aria-label="Start voice input"></button>
			<button type="submit" class="zst-send" data-zst-send aria-label="Send"><span class="zst-btn-text" data-zst-i18n="send">Send</span><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 12l15-7-5 15-2.6-5.4z M11.4 14.6L19 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg></button>
			<button type="button" class="zst-stop" data-zst-stop hidden title="Cancel" aria-label="Cancel"><span class="zst-btn-text" data-zst-i18n="cancel">Cancel</span><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/></svg></button>
		</form>
		<p class="zst-note" data-zst-note>The ZornScience tutor is an AI program, not a person. Your message and recent messages from this chat are sent to Anthropic to generate a reply. Please leave out names, contact details, grades, and other private information, and crop names out of photos. <a class="zst-note-link" href="<?php echo esc_url( home_url( '/privacy/#student-privacy' ) ); ?>" target="_blank" rel="noopener">Read the privacy policy.</a> Your tutor can make mistakes, so double-check important work.</p>
	</div>
	<?php
	return ob_get_clean();
}
