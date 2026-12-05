<?php
/**
 * The 17 tools: id => name, anchor (the slot id the tool code looks for), data file in assets/data/ (if the tool has one) and 'needs': other tools' data it reads
 * (for example Find My Spain stops without the Cost of Living data). The script is assets/tools/<id>.js.
 * Same list as section 5.2 of the plugin brief and the README.
 */

defined( 'ABSPATH' ) || exit;

function sandtons_tools_registry() {
	return array(
		'visa'      => array( 'name' => 'Visa Route Finder', 'anchor' => 'visa-check', 'data' => 'visa-data.json' ),
		'nie'       => array( 'name' => 'NIE Route Finder', 'anchor' => 'nie-check' ),
		'tax'       => array( 'name' => 'Spanish Tax Planning Check', 'anchor' => 'tax-check', 'needs' => array( 'beckham' ) ),
		'beckham'   => array( 'name' => 'Beckham Law Eligibility', 'anchor' => 'beckham-check', 'data' => 'beckham-rates.json' ),
		'timeline'  => array( 'name' => 'Move Timeline', 'anchor' => 'timeline-check' ),
		'buying'    => array( 'name' => 'Buying Costs Calculator', 'anchor' => 'buying-costs', 'data' => 'buying-data.json', 'needs' => array( 'cost', 'mortgage' ) ),
		'cost'      => array( 'name' => 'Cost of Living Comparison', 'anchor' => 'cost-check', 'data' => 'cost-data.json' ),
		'mortgage'  => array( 'name' => 'Mortgage Readiness Score', 'anchor' => 'mortgage-check', 'data' => 'mortgage-data.json', 'needs' => array( 'cost' ) ),
		'transfer'  => array( 'name' => 'Money Transfer Savings Finder', 'anchor' => 'transfer-check', 'data' => 'transfer-data.json', 'needs' => array( 'cost' ) ),
		'health'    => array( 'name' => 'Health Cover Finder', 'anchor' => 'health-check' ),
		'insurance' => array( 'name' => 'Insurance Planner', 'anchor' => 'insurance-check' ),
		'schools'   => array( 'name' => 'School Options', 'anchor' => 'schools-check' ),
		'pm'        => array( 'name' => 'Renting Out Your Property', 'anchor' => 'pm-check' ),
		'settle'    => array( 'name' => 'Settling-In Plan', 'anchor' => 'settle-check' ),
		'rental'    => array( 'name' => 'Renting Costs Breakdown', 'anchor' => 'rental-costs', 'data' => 'rental-data.json', 'needs' => array( 'cost' ) ),
		'fms'       => array( 'name' => 'Find My Spain', 'anchor' => 'find-my-spain', 'data' => 'fms-data.json', 'needs' => array( 'cost' ) ),
		'msp'       => array( 'name' => 'My Spain Plan', 'anchor' => 'my-spain-plan-tool', 'needs' => array( 'cost' ) ),
	);
}

/* the order the scripts load in (the Showroom order): service tools, Find My Spain, then My Spain Plan last */
function sandtons_tools_load_order() {
	return array( 'beckham', 'visa', 'cost', 'mortgage', 'buying', 'transfer', 'rental', 'nie', 'timeline', 'health', 'insurance', 'schools', 'pm', 'settle', 'tax', 'fms', 'msp' );
}
