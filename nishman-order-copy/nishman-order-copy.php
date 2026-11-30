<?php
/**
 * Plugin Name: Nishman Order Copy
 * Description: Tipke za kopiranje kontakata, adrese, poštanskog broja i ukupnog iznosa WooCommerce narudžbe.
 * Version: 1.1.0
 * Author: Nishman Hrvatska
 * License: GPL-2.0-or-later
 * Requires at least: 6.3
 * Requires PHP: 7.4
 * Requires Plugins: woocommerce
 * WC requires at least: 8.2
 * Text Domain: nishman-order-copy
 */

defined( 'ABSPATH' ) || exit;

add_action(
	'before_woocommerce_init',
	static function () {
		if ( class_exists( '\Automattic\WooCommerce\Utilities\FeaturesUtil' ) ) {
			\Automattic\WooCommerce\Utilities\FeaturesUtil::declare_compatibility( 'custom_order_tables', __FILE__, true );
		}
	}
);

add_action(
	'admin_enqueue_scripts',
	static function () {
		if ( ! class_exists( 'WooCommerce' ) || ! function_exists( 'get_current_screen' ) ) {
			return;
		}

		$screen = get_current_screen();
		if ( ! $screen ) {
			return;
		}

		$legacy_editor = 'shop_order' === $screen->id && 'post' === $screen->base;
		$hpos_editor   = function_exists( 'wc_get_page_screen_id' ) && wc_get_page_screen_id( 'shop-order' ) === $screen->id;
		if ( ! $legacy_editor && ! $hpos_editor ) {
			return;
		}

		// No order reads/writes, custom endpoints, settings, or database changes.
		wp_enqueue_style( 'nishman-order-copy', plugins_url( 'assets/order-copy.css', __FILE__ ), array(), '1.1.0' );
		wp_enqueue_script( 'nishman-order-copy', plugins_url( 'assets/order-copy.js', __FILE__ ), array(), '1.1.0', true );
	}
);
