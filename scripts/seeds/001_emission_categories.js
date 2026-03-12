/**
 * Seed emission categories based on GHG Protocol
 * Emission factors sourced from EPA, DEFRA, and IEA
 */
exports.seed = async function (knex) {
  await knex('emission_categories').del();

  await knex('emission_categories').insert([
    // SCOPE 1 — Direct emissions
    {
      scope: 1,
      category_name: 'Stationary Combustion',
      subcategory: 'Natural Gas',
      ghg_protocol_ref: 'Scope 1 - Stationary',
      description: 'Natural gas burned in boilers, furnaces, heaters',
      default_unit: 'therms',
      default_emission_factor: 5.3, // kg CO2e per therm
      emission_factor_source: 'EPA 2024',
    },
    {
      scope: 1,
      category_name: 'Stationary Combustion',
      subcategory: 'Diesel (Generator)',
      ghg_protocol_ref: 'Scope 1 - Stationary',
      description: 'Diesel fuel burned in backup generators',
      default_unit: 'liters',
      default_emission_factor: 2.68, // kg CO2e per liter
      emission_factor_source: 'DEFRA 2024',
    },
    {
      scope: 1,
      category_name: 'Mobile Combustion',
      subcategory: 'Company Vehicles - Petrol',
      ghg_protocol_ref: 'Scope 1 - Mobile',
      description: 'Petrol/gasoline used in company-owned vehicles',
      default_unit: 'liters',
      default_emission_factor: 2.31, // kg CO2e per liter
      emission_factor_source: 'DEFRA 2024',
    },
    {
      scope: 1,
      category_name: 'Mobile Combustion',
      subcategory: 'Company Vehicles - Diesel',
      ghg_protocol_ref: 'Scope 1 - Mobile',
      description: 'Diesel used in company-owned vehicles',
      default_unit: 'liters',
      default_emission_factor: 2.68,
      emission_factor_source: 'DEFRA 2024',
    },
    {
      scope: 1,
      category_name: 'Fugitive Emissions',
      subcategory: 'Refrigerant Leakage',
      ghg_protocol_ref: 'Scope 1 - Fugitive',
      description: 'HFC and other refrigerant leaks from HVAC and cooling systems',
      default_unit: 'kg',
      default_emission_factor: 1430, // kg CO2e per kg (R-134a)
      emission_factor_source: 'IPCC AR5',
    },

    // SCOPE 2 — Purchased energy
    {
      scope: 2,
      category_name: 'Purchased Electricity',
      subcategory: 'Grid Average',
      ghg_protocol_ref: 'Scope 2 - Location-based',
      description: 'Electricity purchased from the grid (location-based)',
      default_unit: 'kWh',
      default_emission_factor: 0.417, // kg CO2e per kWh (US average)
      emission_factor_source: 'EPA eGRID 2024',
    },
    {
      scope: 2,
      category_name: 'Purchased Electricity',
      subcategory: 'Renewable (Market-based)',
      ghg_protocol_ref: 'Scope 2 - Market-based',
      description: 'Electricity with renewable energy certificates or green tariffs',
      default_unit: 'kWh',
      default_emission_factor: 0.0, // Zero if backed by RECs
      emission_factor_source: 'RE100',
    },
    {
      scope: 2,
      category_name: 'Purchased Heat/Steam',
      subcategory: 'District Heating',
      ghg_protocol_ref: 'Scope 2 - Heat',
      description: 'Purchased heat, steam, or cooling from district systems',
      default_unit: 'kWh',
      default_emission_factor: 0.233,
      emission_factor_source: 'IEA 2024',
    },

    // SCOPE 3 — Value chain emissions
    {
      scope: 3,
      category_name: 'Business Travel',
      subcategory: 'Flights - Short Haul',
      ghg_protocol_ref: 'Scope 3 Cat. 6',
      description: 'Flights under 3 hours / 1500km',
      default_unit: 'passenger-km',
      default_emission_factor: 0.255, // kg CO2e per pkm
      emission_factor_source: 'DEFRA 2024',
    },
    {
      scope: 3,
      category_name: 'Business Travel',
      subcategory: 'Flights - Long Haul',
      ghg_protocol_ref: 'Scope 3 Cat. 6',
      description: 'Flights over 3 hours / 1500km',
      default_unit: 'passenger-km',
      default_emission_factor: 0.195,
      emission_factor_source: 'DEFRA 2024',
    },
    {
      scope: 3,
      category_name: 'Employee Commuting',
      subcategory: 'Car (Average)',
      ghg_protocol_ref: 'Scope 3 Cat. 7',
      description: 'Employee commute by personal car',
      default_unit: 'km',
      default_emission_factor: 0.171,
      emission_factor_source: 'DEFRA 2024',
    },
    {
      scope: 3,
      category_name: 'Employee Commuting',
      subcategory: 'Public Transit',
      ghg_protocol_ref: 'Scope 3 Cat. 7',
      description: 'Employee commute by bus, train, metro',
      default_unit: 'km',
      default_emission_factor: 0.089,
      emission_factor_source: 'DEFRA 2024',
    },
    {
      scope: 3,
      category_name: 'Purchased Goods & Services',
      subcategory: 'Spend-based (Average)',
      ghg_protocol_ref: 'Scope 3 Cat. 1',
      description: 'Upstream emissions from purchased goods, estimated by spend',
      default_unit: 'USD',
      default_emission_factor: 0.001, // ~1 kg CO2e per $1000 (varies heavily)
      emission_factor_source: 'EEIO 2024',
    },
    {
      scope: 3,
      category_name: 'Upstream Transportation',
      subcategory: 'Road Freight',
      ghg_protocol_ref: 'Scope 3 Cat. 4',
      description: 'Truck transportation of purchased goods',
      default_unit: 'tonne-km',
      default_emission_factor: 0.107,
      emission_factor_source: 'DEFRA 2024',
    },
    {
      scope: 3,
      category_name: 'Upstream Transportation',
      subcategory: 'Sea Freight',
      ghg_protocol_ref: 'Scope 3 Cat. 4',
      description: 'Sea shipping of purchased goods',
      default_unit: 'tonne-km',
      default_emission_factor: 0.016,
      emission_factor_source: 'DEFRA 2024',
    },
    {
      scope: 3,
      category_name: 'Waste Generated',
      subcategory: 'Landfill',
      ghg_protocol_ref: 'Scope 3 Cat. 5',
      description: 'Waste sent to landfill',
      default_unit: 'tonnes',
      default_emission_factor: 587, // kg CO2e per tonne
      emission_factor_source: 'DEFRA 2024',
    },
    {
      scope: 3,
      category_name: 'Waste Generated',
      subcategory: 'Recycling',
      ghg_protocol_ref: 'Scope 3 Cat. 5',
      description: 'Waste sent for recycling',
      default_unit: 'tonnes',
      default_emission_factor: 21.3,
      emission_factor_source: 'DEFRA 2024',
    },
    {
      scope: 3,
      category_name: 'Use of Sold Products',
      subcategory: 'Energy Consumption',
      ghg_protocol_ref: 'Scope 3 Cat. 11',
      description: 'Energy consumed by products sold to customers during use phase',
      default_unit: 'kWh',
      default_emission_factor: 0.417,
      emission_factor_source: 'EPA eGRID 2024',
    },
  ]);
};
