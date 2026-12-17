/*! Copyright (c) 2026 Free Life. All rights reserved. */
/* Elite Life: marina, hangar y vehículos especiales.
 * Se carga como script normal después de game.html para poder engancharse a
 * Shopping y Assets sin tocar el archivo gigante.
 */
(() => {
  "use strict";
  if (window.FL_ELITE_LIFE) return;
  window.FL_ELITE_LIFE = true;

  const CATS = {
    boats: {
      title: L("ELITE_LIFE_BOATS_YACHTS"),
      short: FL_I18N.L("SPEND_EVENTS_BOAT"),
      dealer: L("ELITE_LIFE_NORTHSTAR_MARINE"),
      icon: "boats/ship-06-superyacht-white.png",
      desc: L("ELITE_LIFE_SPEEDBOATS_YACHTS_AND_SUPERYACHTS"),
    },
    sportbikes: {
      title: FL_I18N.L("ELITE_LIFE_MOTORCYCLES"),
      short: FL_I18N.L("ELITE_LIFE_BIKE"),
      dealer: L("ELITE_LIFE_REDLINE_MOTORCYCLES"),
      icon: "bikes/sportbike-01-ducati-red.png",
      desc: L("ELITE_LIFE_SPORTBIKES_CRUISERS_DIRT_BIKES_AND"),
    },
    planes: {
      title: L("ELITE_LIFE_PRIVATE_AIRCRAFT"),
      short: FL_I18N.L("ELITE_LIFE_AIRCRAFT"),
      dealer: L("HOUSING_CARS_SKYLINE_AIRCRAFT_SALES"),
      icon: "aircraft/private-jet.png",
      desc: L("ELITE_LIFE_SEAPLANES_TURBOPROPS_AND_PRIVATE_JETS"),
    },
    islands: {
      title: FL_I18N.L("ELITE_LIFE_ISLANDS"),
      short: FL_I18N.L("ELITE_LIFE_ISLAND"),
      dealer: L("ELITE_LIFE_ARCHIPELAGO_ESTATES"),
      icon: "islands/island-01-modern-villa.png",
      desc: L("ELITE_LIFE_PRIVATE_AND_WILD_ISLANDS_WITH"),
    },
    helicopters: {
      title: FL_I18N.L("ELITE_LIFE_HELICOPTERS"),
      short: FL_I18N.L("AVATAR_AND_HELICOPTER"),
      dealer: L("ELITE_LIFE_ROTOR_EXECUTIVE"),
      icon: "aircraft/heli-07-corporate-black.png",
      desc: L("ELITE_LIFE_EXECUTIVE_AND_LUXURY_HELICOPTERS"),
    },
  };

  const CATALOG = {
    islands: [
      {
        id: "island-modern-villa",
        name: L("ELITE_LIFE_MODERN_VILLA_ISLAND"),
        price: 9500000,
        upkeep: 95000,
        speed: "14 acres",
        cap: 10,
        img: "islands/island-01-modern-villa.png",
        type: L("ELITE_LIFE_PRIVATE_ISLAND"),
        desc: L("ELITE_LIFE_A_GLASS_AND_POOL_VILLA"),
      },
      {
        id: "island-spanish-villa",
        name: L("ELITE_LIFE_SPANISH_VILLA_ISLAND"),
        price: 7800000,
        upkeep: 80000,
        speed: "12 acres",
        cap: 10,
        img: "islands/island-02-spanish-villa.png",
        type: L("ELITE_LIFE_PRIVATE_ISLAND"),
        desc: L("ELITE_LIFE_TERRACOTTA_ROOFS_ON_A_ROCKY"),
      },
      {
        id: "island-tiki-huts",
        name: L("ELITE_LIFE_TIKI_HUTS_ISLAND"),
        price: 3200000,
        upkeep: 42000,
        speed: "9 acres",
        cap: 8,
        img: "islands/island-03-tiki-huts.png",
        type: L("ELITE_LIFE_PRIVATE_ISLAND"),
        desc: L("ELITE_LIFE_STILT_HUTS_LOUNGERS_AND_A"),
      },
      {
        id: "island-manor-house",
        name: L("ELITE_LIFE_MANOR_ISLAND"),
        price: 14000000,
        upkeep: 140000,
        speed: "20 acres",
        cap: 14,
        img: "islands/island-04-manor-house.png",
        type: L("ELITE_LIFE_PRIVATE_ISLAND"),
        desc: L("ELITE_LIFE_A_GRAND_MANOR_WITH_TERRACED"),
      },
      {
        id: "island-farm-water-tower",
        name: L("ELITE_LIFE_FARM_ISLAND"),
        price: 4500000,
        upkeep: 52000,
        speed: "16 acres",
        cap: 8,
        img: "islands/island-05-farm-water-tower.png",
        type: L("ELITE_LIFE_PRIVATE_ISLAND"),
        desc: L("ELITE_LIFE_COTTAGES_CROPS_AND_A_WATER"),
      },
      {
        id: "island-jungle-cabin",
        name: L("ELITE_LIFE_JUNGLE_CABIN_ISLAND"),
        price: 1600000,
        upkeep: 24000,
        speed: "11 acres",
        cap: 4,
        img: "islands/island-06-jungle-cabin.png",
        type: L("ELITE_LIFE_PRIVATE_ISLAND"),
        desc: L("ELITE_LIFE_ONE_CABIN_HIDDEN_UNDER_THE"),
      },
      {
        id: "island-lighthouse",
        name: L("ELITE_LIFE_LIGHTHOUSE_ISLAND"),
        price: 5200000,
        upkeep: 60000,
        speed: "8 acres",
        cap: 6,
        img: "islands/island-07-lighthouse.png",
        type: L("ELITE_LIFE_PRIVATE_ISLAND"),
        desc: L("ELITE_LIFE_A_WORKING_LIGHTHOUSE_AND_THE"),
      },
      {
        id: "island-pool-house",
        name: L("ELITE_LIFE_POOL_HOUSE_ISLAND"),
        price: 8400000,
        upkeep: 90000,
        speed: "13 acres",
        cap: 10,
        img: "islands/island-08-pool-house.png",
        type: L("ELITE_LIFE_PRIVATE_ISLAND"),
        desc: L("ELITE_LIFE_A_FLAT_ROOF_HOUSE_WITH"),
      },
      {
        id: "island-windmill-farm",
        name: L("ELITE_LIFE_WINDMILL_ISLAND"),
        price: 4100000,
        upkeep: 48000,
        speed: "15 acres",
        cap: 8,
        img: "islands/island-09-windmill-farm.png",
        type: L("ELITE_LIFE_PRIVATE_ISLAND"),
        desc: L("ELITE_LIFE_A_WINDMILL_A_FARMHOUSE_AND"),
      },
      {
        id: "island-cliff-house",
        name: L("ELITE_LIFE_CLIFF_HOUSE_ISLAND"),
        price: 11000000,
        upkeep: 115000,
        speed: "12 acres",
        cap: 10,
        img: "islands/island-10-cliff-house.png",
        type: L("ELITE_LIFE_PRIVATE_ISLAND"),
        desc: L("ELITE_LIFE_A_MODERN_HOUSE_CARVED_INTO"),
      },
      {
        id: "island-village-shop",
        name: L("ELITE_LIFE_VILLAGE_ISLAND"),
        price: 6500000,
        upkeep: 70000,
        speed: "18 acres",
        cap: 12,
        img: "islands/island-11-village-shop.png",
        type: L("ELITE_LIFE_PRIVATE_ISLAND"),
        desc: L("ELITE_LIFE_A_TINY_TOWN_WITH_A"),
      },
      {
        id: "island-golf-course",
        name: L("ELITE_LIFE_GOLF_ISLAND"),
        price: 18000000,
        upkeep: 180000,
        speed: "30 acres",
        cap: 12,
        img: "islands/island-12-golf-course.png",
        type: L("ELITE_LIFE_PRIVATE_ISLAND"),
        desc: L("ELITE_LIFE_YOUR_OWN_PRIVATE_GOLF_COURSE"),
      },
      {
        id: "island-wild-lagoon-hill",
        name: L("ELITE_LIFE_LAGOON_HILL"),
        price: 2100000,
        upkeep: 18000,
        speed: "10 acres",
        cap: 4,
        img: "islands/wild-01-lagoon-hill.png",
        type: L("ELITE_LIFE_WILD_ISLAND"),
        desc: L("ELITE_LIFE_AN_UNTOUCHED_ISLAND_WITH_A"),
      },
      {
        id: "island-wild-rocky-peak",
        name: L("ELITE_LIFE_ROCKY_PEAK"),
        price: 1400000,
        upkeep: 14000,
        speed: "8 acres",
        cap: 2,
        img: "islands/wild-02-rocky-peak.png",
        type: L("ELITE_LIFE_WILD_ISLAND"),
        desc: L("ELITE_LIFE_A_STEEP_ROCKY_PEAK_ABOVE"),
      },
      {
        id: "island-wild-meadow",
        name: L("ELITE_LIFE_MEADOW_ISLE"),
        price: 1200000,
        upkeep: 12000,
        speed: "14 acres",
        cap: 4,
        img: "islands/wild-03-meadow.png",
        type: L("ELITE_LIFE_WILD_ISLAND"),
        desc: L("ELITE_LIFE_GREEN_MEADOWS_AND_A_QUIET"),
      },
      {
        id: "island-wild-yacht-villa",
        name: L("ELITE_LIFE_YACHT_VILLA"),
        price: 12000000,
        upkeep: 125000,
        speed: "11 acres",
        cap: 10,
        img: "islands/wild-04-yacht-villa.png",
        type: L("ELITE_LIFE_WILD_ISLAND"),
        desc: L("ELITE_LIFE_A_WHITE_VILLA_ON_THE"),
      },
      {
        id: "island-wild-cave-island",
        name: L("ELITE_LIFE_CAVE_ISLAND"),
        price: 1900000,
        upkeep: 16000,
        speed: "9 acres",
        cap: 4,
        img: "islands/wild-05-cave-island.png",
        type: L("ELITE_LIFE_WILD_ISLAND"),
        desc: L("ELITE_LIFE_SEA_CAVES_UNDER_A_TALL"),
      },
      {
        id: "island-wild-flat-meadow",
        name: L("ELITE_LIFE_FLAT_MEADOW"),
        price: 900000,
        upkeep: 9000,
        speed: "16 acres",
        cap: 4,
        img: "islands/wild-06-flat-meadow.png",
        type: L("ELITE_LIFE_WILD_ISLAND"),
        desc: L("ELITE_LIFE_A_LOW_WIDE_ISLAND_WITH"),
      },
      {
        id: "island-wild-lighthouse",
        name: L("ELITE_LIFE_LIGHTHOUSE_ISLE"),
        price: 3800000,
        upkeep: 40000,
        speed: "8 acres",
        cap: 6,
        img: "islands/wild-07-lighthouse.png",
        type: L("ELITE_LIFE_WILD_ISLAND"),
        desc: L("ELITE_LIFE_A_LIGHTHOUSE_ON_A_WILD"),
      },
      {
        id: "island-wild-lagoon-cave",
        name: L("ELITE_LIFE_LAGOON_CAVE"),
        price: 2600000,
        upkeep: 22000,
        speed: "9 acres",
        cap: 4,
        img: "islands/wild-08-lagoon-cave.png",
        type: L("ELITE_LIFE_WILD_ISLAND"),
        desc: L("ELITE_LIFE_A_TURQUOISE_POOL_INSIDE_A"),
      },
      {
        id: "island-wild-stilt-hut",
        name: L("ELITE_LIFE_STILT_HUT"),
        price: 1100000,
        upkeep: 12000,
        speed: "7 acres",
        cap: 3,
        img: "islands/wild-09-stilt-hut.png",
        type: L("ELITE_LIFE_WILD_ISLAND"),
        desc: L("ELITE_LIFE_A_LONE_HUT_ON_STILTS"),
      },
      {
        id: "island-wild-white-villa",
        name: L("ELITE_LIFE_WHITE_VILLA"),
        price: 9000000,
        upkeep: 95000,
        speed: "12 acres",
        cap: 10,
        img: "islands/wild-10-white-villa.png",
        type: L("ELITE_LIFE_WILD_ISLAND"),
        desc: L("ELITE_LIFE_A_WHITE_VILLA_WITH_A"),
      },
      {
        id: "island-wild-palm-meadow",
        name: L("ELITE_LIFE_PALM_MEADOW"),
        price: 1000000,
        upkeep: 10000,
        speed: "13 acres",
        cap: 4,
        img: "islands/wild-11-palm-meadow.png",
        type: L("ELITE_LIFE_WILD_ISLAND"),
        desc: L("ELITE_LIFE_PALM_TREES_AND_OPEN_GRASS"),
      },
      {
        id: "island-wild-arch-cave",
        name: L("ELITE_LIFE_ARCH_CAVE"),
        price: 2300000,
        upkeep: 20000,
        speed: "9 acres",
        cap: 4,
        img: "islands/wild-12-arch-cave.png",
        type: L("ELITE_LIFE_WILD_ISLAND"),
        desc: L("ELITE_LIFE_A_NATURAL_STONE_ARCH_OVER"),
      },
    ],
    boats: [
      {
        id: "speedboat",
        name: L("ELITE_LIFE_MARLIN_22_SPEEDBOAT"),
        price: 85000,
        upkeep: 420,
        speed: "54 kn",
        cap: 6,
        img: "boats/ship-09-speedboat.png",
        desc: L("ELITE_LIFE_A_FAST_WEEKEND_BOAT_WITH"),
      },
      {
        id: "sport-yacht",
        name: L("ELITE_LIFE_CORSAIR_SPORT_YACHT"),
        price: 650000,
        upkeep: 2400,
        speed: "38 kn",
        cap: 10,
        img: "boats/ship-10-sport-yacht.png",
        desc: L("ELITE_LIFE_A_SLEEK_SPORT_YACHT_WITH"),
      },
      {
        id: "sailing-yacht",
        name: L("ELITE_LIFE_AURORA_SAILING_YACHT"),
        price: 1400000,
        upkeep: 3900,
        speed: "14 kn",
        cap: 12,
        img: "boats/sailing-yacht.png",
        desc: L("ELITE_LIFE_A_BLUE_WATER_SAILING_YACHT"),
      },
      {
        id: "fishing-yacht",
        name: L("ELITE_LIFE_MARLIN_55_SPORTFISHER"),
        price: 1900000,
        upkeep: 7200,
        speed: "32 kn",
        cap: 10,
        img: "boats/ship-11-fishing-yacht.png",
        desc: L("ELITE_LIFE_A_TOURNAMENT_GRADE_SPORTFISHER_WITH"),
      },
      {
        id: "catamaran",
        name: L("ELITE_LIFE_TWIN_STAR_44_CATAMARAN"),
        price: 2100000,
        upkeep: 6800,
        speed: "20 kn",
        cap: 14,
        img: "boats/ship-12-catamaran.png",
        desc: L("ELITE_LIFE_TWO_HULLS_FOUR_CABINS_AND"),
      },
      {
        id: "navy-patrol",
        name: L("ELITE_LIFE_SENTINEL_48_PATROL_BOAT"),
        price: 2800000,
        upkeep: 18000,
        speed: "34 kn",
        cap: 10,
        img: "boats/ship-04-navy.png",
        desc: L("ELITE_LIFE_A_GREY_GO_FAST_PATROL"),
      },
      {
        id: "cruise-ship",
        name: L("ELITE_LIFE_VOYAGER_320_CRUISE"),
        price: 3200000,
        upkeep: 12000,
        speed: "22 kn",
        cap: 40,
        img: "boats/ship-01-cruise.png",
        desc: L("ELITE_LIFE_A_SMALL_CRUISE_HULL_WITH"),
      },
      {
        id: "offshore",
        name: L("ELITE_LIFE_HORIZON_OFFSHORE_75"),
        price: 4200000,
        upkeep: 26000,
        speed: "24 kn",
        cap: 16,
        img: "boats/ship-03-offshore.png",
        desc: L("ELITE_LIFE_A_BLUE_WATER_OFFSHORE_CRUISER"),
      },
      {
        id: "azure-yacht",
        name: L("ELITE_LIFE_AZURE_36_SUPERYACHT"),
        price: 6900000,
        upkeep: 18000,
        speed: "26 kn",
        cap: 18,
        img: "boats/ship-08-superyacht-blue.png",
        desc: L("ELITE_LIFE_A_BLUE_HULLED_SUPERYACHT_WITH"),
      },
      {
        id: "onyx-yacht",
        name: L("ELITE_LIFE_ONYX_38_SUPERYACHT"),
        price: 7200000,
        upkeep: 19000,
        speed: "25 kn",
        cap: 20,
        img: "boats/ship-05-superyacht-black.png",
        desc: L("ELITE_LIFE_ALL_BLACK_ALL_GLASS_ALL"),
      },
      {
        id: "superyacht",
        name: L("ELITE_LIFE_SOVEREIGN_44_SUPERYACHT"),
        price: 8500000,
        upkeep: 22000,
        speed: "26 kn",
        cap: 24,
        img: "boats/ship-06-superyacht-white.png",
        desc: L("ELITE_LIFE_CREW_QUARTERS_A_HELIPAD_AND"),
      },
      {
        id: "aurum-yacht",
        name: L("ELITE_LIFE_AURUM_42_SUPERYACHT"),
        price: 9100000,
        upkeep: 24000,
        speed: "24 kn",
        cap: 22,
        img: "boats/ship-07-superyacht-gold.png",
        desc: L("ELITE_LIFE_TEAK_DECKS_AND_GOLD_TRIM"),
      },
      {
        id: "cargo-ship",
        name: L("ELITE_LIFE_MERIDIAN_CARGO_900"),
        price: 12500000,
        upkeep: 60000,
        speed: "18 kn",
        cap: 12,
        img: "boats/ship-02-container.png",
        desc: L("ELITE_LIFE_A_PRIVATELY_OWNED_CONTAINER_SHIP"),
      },
    ],
    sportbikes: [
      {
        id: "sportbike-ducati",
        name: L("ELITE_LIFE_DUCATI_PANIGALE_V4"),
        price: 32000,
        upkeep: 900,
        speed: "186 mph",
        cap: 2,
        img: "bikes/sportbike-01-ducati-red.png",
        desc: L("ELITE_LIFE_THE_RED_ONE_LOSES_EVERY"),
      },
      {
        id: "sportbike-yamaha",
        name: L("ELITE_LIFE_YAMAHA_YZF_R1"),
        price: 24500,
        upkeep: 700,
        speed: "186 mph",
        cap: 2,
        img: "bikes/sportbike-02-yamaha-blue.png",
        desc: L("ELITE_LIFE_A_BLUE_LITRE_BIKE_THAT"),
      },
      {
        id: "sportbike-bmw",
        name: L("ELITE_LIFE_BMW_S1000RR"),
        price: 26000,
        upkeep: 760,
        speed: "188 mph",
        cap: 2,
        img: "bikes/sportbike-03-bmw-black.png",
        desc: L("ELITE_LIFE_SHARP_FAST_AND_GERMAN_TO"),
      },
      {
        id: "sportbike-kawasaki",
        name: L("ELITE_LIFE_KAWASAKI_NINJA_ZX_10R"),
        price: 23000,
        upkeep: 680,
        speed: "186 mph",
        cap: 2,
        img: "bikes/sportbike-04-kawasaki-green.png",
        desc: L("ELITE_LIFE_LIME_GREEN_TRACK_BRED_AND"),
      },
      {
        id: "sportbike-suzuki",
        name: L("ELITE_LIFE_SUZUKI_GSX_R1000R"),
        price: 21500,
        upkeep: 640,
        speed: "186 mph",
        cap: 2,
        img: "bikes/sportbike-05-suzuki-white.png",
        desc: L("ELITE_LIFE_THE_SENSIBLE_SUPERBIKE_STILL_DOES"),
      },
      {
        id: "sportbike-ktm-orange",
        name: L("ELITE_LIFE_KTM_1290_SUPER_DUKE_R"),
        price: 21000,
        upkeep: 610,
        speed: "180 mph",
        cap: 2,
        img: "bikes/sportbike-06-ktm-orange.png",
        desc: L("ELITE_LIFE_A_NAKED_BIKE_THAT_BEHAVES"),
      },
      {
        id: "sportbike-honda",
        name: L("ELITE_LIFE_HONDA_CBR1000RR_R_FIREBLADE"),
        price: 28500,
        upkeep: 780,
        speed: "186 mph",
        cap: 2,
        img: "bikes/sportbike-07-honda-red.png",
        desc: L("ELITE_LIFE_HONDA_RELIABILITY_WITH_A_RACE"),
      },
      {
        id: "sportbike-aprilia",
        name: L("ELITE_LIFE_APRILIA_RSV4_FACTORY"),
        price: 27000,
        upkeep: 800,
        speed: "190 mph",
        cap: 2,
        img: "bikes/sportbike-08-aprilia-black.png",
        desc: L("ELITE_LIFE_AN_ITALIAN_V4_THAT_SOUNDS"),
      },
      {
        id: "sportbike-triumph",
        name: L("ELITE_LIFE_TRIUMPH_SPEED_TRIPLE_1200_RS"),
        price: 19500,
        upkeep: 520,
        speed: "170 mph",
        cap: 2,
        img: "bikes/sportbike-09-triumph-black.png",
        desc: L("ELITE_LIFE_A_TRIPLE_CYLINDER_HOOLIGAN_WITH"),
      },
      {
        id: "sportbike-bmw-m",
        name: L("ELITE_LIFE_BMW_M_1000_RR"),
        price: 45000,
        upkeep: 1400,
        speed: "190 mph",
        cap: 2,
        img: "bikes/sportbike-10-bmw-white.png",
        desc: L("ELITE_LIFE_CARBON_WHEELS_WINGLETS_AND_A"),
      },
      {
        id: "sportbike-mvagusta",
        name: L("ELITE_LIFE_MV_AGUSTA_F4_CLAUDIO"),
        price: 78000,
        upkeep: 2200,
        speed: "186 mph",
        cap: 2,
        img: "bikes/sportbike-11-mvagusta-red.png",
        desc: L("ELITE_LIFE_A_LIMITED_RUN_COLLECTOR_S"),
      },
      {
        id: "sportbike-ktm-rc8c",
        name: L("ELITE_LIFE_KTM_RC_8C"),
        price: 42000,
        upkeep: 1300,
        speed: "175 mph",
        cap: 1,
        img: "bikes/sportbike-12-ktm-black.png",
        desc: L("ELITE_LIFE_A_TRACK_ONLY_WEAPON_WITH"),
      },
      {
        id: "moto-yamaha-r6",
        name: L("ELITE_LIFE_YAMAHA_YZF_R6"),
        price: 12500,
        upkeep: 450,
        speed: "160 mph",
        cap: 2,
        img: "bikes/moto-01-yamaha-r6-blue.png",
        type: "moto",
        desc: L("ELITE_LIFE_A_SCREAMING_SUPERSPORT_THAT_WANTS"),
      },
      {
        id: "moto-honda-crf",
        name: L("ELITE_LIFE_HONDA_CRF450RX"),
        price: 10200,
        upkeep: 380,
        speed: "85 mph",
        cap: 1,
        img: "bikes/moto-02-honda-crf-red.png",
        type: "moto",
        desc: L("ELITE_LIFE_A_RED_ENDURO_BUILT_FOR"),
      },
      {
        id: "moto-kawasaki-ninja",
        name: L("ELITE_LIFE_KAWASAKI_NINJA_ZX_6R"),
        price: 11800,
        upkeep: 440,
        speed: "160 mph",
        cap: 2,
        img: "bikes/moto-03-kawasaki-ninja-black.png",
        type: "moto",
        desc: L("ELITE_LIFE_BLACK_GREEN_WHEELED_AND_VERY"),
      },
      {
        id: "moto-harley-street-bob",
        name: L("ELITE_LIFE_HARLEY_DAVIDSON_STREET_BOB"),
        price: 17500,
        upkeep: 560,
        speed: "110 mph",
        cap: 2,
        img: "bikes/moto-04-harley-black.png",
        type: "moto",
        desc: L("ELITE_LIFE_BLACK_PAINT_LOUD_PIPES_AND"),
      },
      {
        id: "moto-honda-scooter",
        name: L("ELITE_LIFE_HONDA_CLICK_160_SCOOTER"),
        price: 3800,
        upkeep: 220,
        speed: "62 mph",
        cap: 2,
        img: "bikes/moto-05-honda-scooter-white.png",
        type: "moto",
        desc: L("ELITE_LIFE_THE_SENSIBLE_WHITE_SCOOTER_THAT"),
      },
      {
        id: "moto-bmw-gs",
        name: L("ELITE_LIFE_BMW_R_1250_GS_ADVENTURE"),
        price: 20500,
        upkeep: 650,
        speed: "125 mph",
        cap: 2,
        img: "bikes/moto-06-bmw-gs-black.png",
        type: "moto",
        desc: L("ELITE_LIFE_GOLD_WHEELS_BIG_TANK_AND"),
      },
      {
        id: "moto-ducati-panigale",
        name: L("ELITE_LIFE_DUCATI_PANIGALE_V2"),
        price: 19500,
        upkeep: 620,
        speed: "170 mph",
        cap: 2,
        img: "bikes/moto-07-ducati-panigale-red.png",
        type: "moto",
        desc: L("ELITE_LIFE_ITALIAN_RED_TINY_SEAT_ENORMOUS"),
      },
      {
        id: "moto-suzuki-gsxr",
        name: L("ELITE_LIFE_SUZUKI_GSX_R1000R"),
        price: 18500,
        upkeep: 600,
        speed: "186 mph",
        cap: 2,
        img: "bikes/moto-08-suzuki-gsxr-blue.png",
        type: "moto",
        desc: L("ELITE_LIFE_A_BLUE_SUPERBIKE_WITH_RACING"),
      },
      {
        id: "moto-chopper",
        name: L("ELITE_LIFE_CUSTOM_BLACK_CHOPPER"),
        price: 24500,
        upkeep: 700,
        speed: "105 mph",
        cap: 2,
        img: "bikes/moto-09-chopper-black.png",
        type: "moto",
        desc: L("ELITE_LIFE_LONG_FORKS_FLAME_PAINT_AND"),
      },
      {
        id: "moto-ktm-enduro",
        name: L("ELITE_LIFE_KTM_350_EXC_F_ENDURO"),
        price: 11200,
        upkeep: 400,
        speed: "80 mph",
        cap: 1,
        img: "bikes/moto-10-ktm-enduro-white.png",
        type: "moto",
        desc: L("ELITE_LIFE_A_LIGHT_ENDURO_THAT_EATS"),
      },
      {
        id: "moto-kawasaki-z",
        name: L("ELITE_LIFE_KAWASAKI_Z900"),
        price: 9800,
        upkeep: 380,
        speed: "150 mph",
        cap: 2,
        img: "bikes/moto-11-kawasaki-z-green.png",
        type: "moto",
        desc: L("ELITE_LIFE_A_GREEN_NAKED_BIKE_WITH"),
      },
      {
        id: "moto-honda-goldwing",
        name: L("ELITE_LIFE_HONDA_GOLD_WING_TOUR"),
        price: 27500,
        upkeep: 780,
        speed: "125 mph",
        cap: 2,
        img: "bikes/moto-12-honda-goldwing-red.png",
        type: "moto",
        desc: L("ELITE_LIFE_A_RED_TOURING_CRUISER_WITH"),
      },
      {
        id: "dirt-honda-crf450r",
        name: L("ELITE_LIFE_HONDA_CRF450R"),
        price: 9800,
        upkeep: 380,
        speed: "85 mph",
        cap: 1,
        img: "bikes/dirt-01-honda-crf-red.png",
        type: L("ELITE_LIFE_DIRT_BIKE"),
        desc: L("ELITE_LIFE_RED_AND_READY_FOR_THE"),
      },
      {
        id: "dirt-yamaha-yz450f",
        name: L("ELITE_LIFE_YAMAHA_YZ450F"),
        price: 9600,
        upkeep: 370,
        speed: "85 mph",
        cap: 1,
        img: "bikes/dirt-02-yamaha-yz-blue.png",
        type: L("ELITE_LIFE_DIRT_BIKE"),
        desc: L("ELITE_LIFE_BLUE_FAST_AND_BUILT_TO"),
      },
      {
        id: "dirt-kawasaki-kx450",
        name: L("ELITE_LIFE_KAWASAKI_KX450"),
        price: 9500,
        upkeep: 370,
        speed: "85 mph",
        cap: 1,
        img: "bikes/dirt-03-kawasaki-kx-green.png",
        type: L("ELITE_LIFE_DIRT_BIKE"),
        desc: L("ELITE_LIFE_LIME_GREEN_AND_MEAN_OVER"),
      },
      {
        id: "dirt-ktm-450-sxf",
        name: L("ELITE_LIFE_KTM_450_SX_F"),
        price: 10900,
        upkeep: 400,
        speed: "85 mph",
        cap: 1,
        img: "bikes/dirt-04-ktm-sx-orange.png",
        type: L("ELITE_LIFE_DIRT_BIKE"),
        desc: L("ELITE_LIFE_ORANGE_FURY_STRAIGHT_FROM_THE"),
      },
      {
        id: "dirt-husqvarna-fc450",
        name: L("ELITE_LIFE_HUSQVARNA_FC_450"),
        price: 11000,
        upkeep: 410,
        speed: "85 mph",
        cap: 1,
        img: "bikes/dirt-05-husqvarna-white.png",
        type: L("ELITE_LIFE_DIRT_BIKE"),
        desc: L("ELITE_LIFE_WHITE_AND_NAVY_WITH_PLENTY"),
      },
      {
        id: "dirt-suzuki-rmz450",
        name: L("ELITE_LIFE_SUZUKI_RM_Z450"),
        price: 9300,
        upkeep: 360,
        speed: "85 mph",
        cap: 1,
        img: "bikes/dirt-06-suzuki-rm-yellow.png",
        type: L("ELITE_LIFE_DIRT_BIKE"),
        desc: L("ELITE_LIFE_A_YELLOW_MOTOCROSS_CLASSIC_THAT"),
      },
      {
        id: "dirt-gasgas-mc450f",
        name: L("ELITE_LIFE_GASGAS_MC_450F"),
        price: 10300,
        upkeep: 390,
        speed: "85 mph",
        cap: 1,
        img: "bikes/dirt-07-gasgas-red.png",
        type: L("ELITE_LIFE_DIRT_BIKE"),
        desc: L("ELITE_LIFE_RED_RACE_MACHINE_WITH_SERIOUS"),
      },
      {
        id: "dirt-beta-450-rx",
        name: L("ELITE_LIFE_BETA_450_RX"),
        price: 10800,
        upkeep: 400,
        speed: "85 mph",
        cap: 1,
        img: "bikes/dirt-08-beta-white.png",
        type: L("ELITE_LIFE_DIRT_BIKE"),
        desc: L("ELITE_LIFE_WHITE_ITALIAN_ENDURO_CROSS_FOR"),
      },
      {
        id: "dirt-sherco-450-sef",
        name: L("ELITE_LIFE_SHERCO_450_SEF_R"),
        price: 11200,
        upkeep: 410,
        speed: "85 mph",
        cap: 1,
        img: "bikes/dirt-09-sherco-blue.png",
        type: L("ELITE_LIFE_DIRT_BIKE"),
        desc: L("ELITE_LIFE_BLUE_WITH_GREEN_RIMS_BUILT"),
      },
      {
        id: "dirt-tm-mx-450",
        name: L("ELITE_LIFE_TM_RACING_MX_450_FI"),
        price: 9900,
        upkeep: 380,
        speed: "85 mph",
        cap: 1,
        img: "bikes/dirt-10-tm-racing-blue.png",
        type: L("ELITE_LIFE_DIRT_BIKE"),
        desc: L("ELITE_LIFE_A_LIGHT_BLUE_RACE_BIKE"),
      },
      {
        id: "dirt-kawasaki-kx450-factory",
        name: L("ELITE_LIFE_KAWASAKI_KX450_FACTORY_EDITION"),
        price: 13800,
        upkeep: 500,
        speed: "85 mph",
        cap: 1,
        img: "bikes/dirt-11-monster-black-green.png",
        type: L("ELITE_LIFE_DIRT_BIKE"),
        desc: L("ELITE_LIFE_BLACK_AND_GREEN_FACTORY_GRAPHICS"),
      },
      {
        id: "dirt-honda-crf450r-works",
        name: L("ELITE_LIFE_HONDA_CRF450R_WORKS_EDITION"),
        price: 12400,
        upkeep: 460,
        speed: "85 mph",
        cap: 1,
        img: "bikes/dirt-12-honda-crf-red-2.png",
        type: L("ELITE_LIFE_DIRT_BIKE"),
        desc: L("ELITE_LIFE_THE_RED_WORKS_BIKE_WITH"),
      },
      {
        id: "scooter-honda-dio-black",
        name: L("ELITE_LIFE_HONDA_DIO_110_BLACK"),
        price: 3200,
        upkeep: 190,
        speed: "55 mph",
        cap: 2,
        img: "bikes/scooter-01-honda-dio-black.png",
        type: "scooter",
        desc: L("ELITE_LIFE_A_SLEEK_BLACK_CITY_SCOOTER"),
      },
      {
        id: "scooter-yamaha-zuma",
        name: L("ELITE_LIFE_YAMAHA_ZUMA_125_BLUE"),
        price: 3900,
        upkeep: 230,
        speed: "60 mph",
        cap: 2,
        img: "bikes/scooter-02-yamaha-zuma-blue.png",
        type: "scooter",
        desc: L("ELITE_LIFE_RUGGED_LITTLE_BLUE_SCOOTER_WITH"),
      },
      {
        id: "scooter-honda-dio-pink",
        name: L("ELITE_LIFE_HONDA_DIO_PINK_EDITION"),
        price: 3300,
        upkeep: 190,
        speed: "55 mph",
        cap: 2,
        img: "bikes/scooter-03-honda-dio-pink.png",
        type: "scooter",
        desc: L("ELITE_LIFE_HOT_PINK_SMALL_ENGINE_HUGE"),
      },
      {
        id: "scooter-yamaha-purple",
        name: L("ELITE_LIFE_YAMAHA_JOG_RR_PURPLE"),
        price: 3100,
        upkeep: 190,
        speed: "55 mph",
        cap: 2,
        img: "bikes/scooter-04-yamaha-purple.png",
        type: "scooter",
        desc: L("ELITE_LIFE_A_PURPLE_CITY_RUNABOUT_WITH"),
      },
      {
        id: "scooter-honda-dio-white",
        name: L("ELITE_LIFE_HONDA_DIO_110_WHITE"),
        price: 3200,
        upkeep: 190,
        speed: "55 mph",
        cap: 2,
        img: "bikes/scooter-05-honda-dio-white.png",
        type: "scooter",
        desc: L("ELITE_LIFE_CLEAN_WHITE_PAINT_AND_NEAT"),
      },
      {
        id: "scooter-yamaha-zuma-red",
        name: L("ELITE_LIFE_YAMAHA_ZUMA_125_RED"),
        price: 3900,
        upkeep: 230,
        speed: "60 mph",
        cap: 2,
        img: "bikes/scooter-06-yamaha-zuma-red.png",
        type: "scooter",
        desc: L("ELITE_LIFE_THE_RED_ZUMA_TOUGH_LOUD"),
      },
      {
        id: "scooter-yamaha-jog-white",
        name: L("ELITE_LIFE_YAMAHA_JOG_WHITE"),
        price: 3000,
        upkeep: 180,
        speed: "55 mph",
        cap: 2,
        img: "bikes/scooter-07-yamaha-jog-white.png",
        type: "scooter",
        desc: L("ELITE_LIFE_A_WHITE_CHEAP_AND_CHEERFUL"),
      },
      {
        id: "scooter-honda-zx",
        name: L("ELITE_LIFE_HONDA_DIO_ZX_BLACK"),
        price: 3400,
        upkeep: 200,
        speed: "55 mph",
        cap: 2,
        img: "bikes/scooter-08-honda-zx-black.png",
        type: "scooter",
        desc: L("ELITE_LIFE_SHARP_BLACK_STYLING_AND_A"),
      },
      {
        id: "scooter-suzuki-address",
        name: L("ELITE_LIFE_SUZUKI_ADDRESS_110_BLUE"),
        price: 2900,
        upkeep: 170,
        speed: "55 mph",
        cap: 2,
        img: "bikes/scooter-09-suzuki-blue.png",
        type: "scooter",
        desc: L("ELITE_LIFE_BLUE_AND_WHITE_AND_ABSURDLY"),
      },
      {
        id: "scooter-honda-dio-red",
        name: L("ELITE_LIFE_HONDA_DIO_110_RED"),
        price: 3200,
        upkeep: 190,
        speed: "55 mph",
        cap: 2,
        img: "bikes/scooter-10-honda-dio-red.png",
        type: "scooter",
        desc: L("ELITE_LIFE_A_RED_SCOOTER_THAT_MAKES"),
      },
      {
        id: "scooter-yamaha-aerox",
        name: L("ELITE_LIFE_YAMAHA_AEROX_155"),
        price: 4500,
        upkeep: 260,
        speed: "60 mph",
        cap: 2,
        img: "bikes/scooter-11-yamaha-yellow.png",
        type: "scooter",
        desc: L("ELITE_LIFE_THE_YELLOW_ONE_QUICK_LOUD"),
      },
      {
        id: "scooter-honda-dio-green",
        name: L("ELITE_LIFE_HONDA_DIO_ARMY_GREEN"),
        price: 3200,
        upkeep: 190,
        speed: "55 mph",
        cap: 2,
        img: "bikes/scooter-12-honda-dio-green.png",
        type: "scooter",
        desc: L("ELITE_LIFE_MATTE_ARMY_GREEN_FOR_A"),
      },
    ],
    planes: [
      {
        id: "seaplane",
        name: L("ELITE_LIFE_KINGFISHER_SEAPLANE"),
        price: 450000,
        upkeep: 1800,
        speed: "145 kt",
        cap: 6,
        img: "aircraft/seaplane.png",
        desc: L("ELITE_LIFE_A_RUGGED_AMPHIBIAN_THAT_CAN"),
      },
      {
        id: "turboprop",
        name: L("ELITE_LIFE_MERIDIAN_T6_TURBOPROP"),
        price: 1800000,
        upkeep: 5200,
        speed: "310 kt",
        cap: 9,
        img: "aircraft/turboprop.png",
        desc: L("ELITE_LIFE_A_DEPENDABLE_EXECUTIVE_TURBOPROP_WITH"),
      },
      {
        id: "private-jet",
        name: L("ELITE_LIFE_AERIS_ZEPHYR_JET"),
        price: 12000000,
        upkeep: 38000,
        speed: "480 kt",
        cap: 12,
        img: "aircraft/private-jet.png",
        desc: L("ELITE_LIFE_A_LONG_RANGE_PRIVATE_JET"),
      },
      {
        id: "airliner",
        name: L("ELITE_LIFE_SKYLINE_737_BBJ"),
        price: 45000000,
        upkeep: 125000,
        speed: "510 kt",
        cap: 42,
        img: "aircraft/airliner.png",
        desc: L("ELITE_LIFE_A_CONVERTED_AIRLINER_FOR_ENTOURAGES"),
      },
      {
        id: "plane-01-airliner-blue",
        name: L("ELITE_LIFE_MERIDIAN_A320_SHUTTLE"),
        price: 38000000,
        upkeep: 95000,
        speed: "470 kt",
        cap: 40,
        img: "aircraft/plane-01-airliner-blue.png",
        desc: L("ELITE_LIFE_A_NARROW_BODY_AIRLINER_REFIT"),
      },
      {
        id: "plane-02-airliner-red-stripe",
        name: L("ELITE_LIFE_SUNRISE_A320_CHARTER"),
        price: 36000000,
        upkeep: 92000,
        speed: "470 kt",
        cap: 40,
        img: "aircraft/plane-02-airliner-red-stripe.png",
        desc: L("ELITE_LIFE_A_SHORT_HAUL_AIRLINER_WITH"),
      },
      {
        id: "plane-03-bizjet-gold",
        name: L("ELITE_LIFE_SOVEREIGN_G650_JET"),
        price: 68000000,
        upkeep: 160000,
        speed: "516 kt",
        cap: 16,
        img: "aircraft/plane-03-bizjet-gold.png",
        desc: L("ELITE_LIFE_AN_ULTRA_LONG_RANGE_BUSINESS"),
      },
      {
        id: "plane-04-turboprop-navy",
        name: L("ELITE_LIFE_ATLAS_ATR_TURBOPROP"),
        price: 22000000,
        upkeep: 64000,
        speed: "270 kt",
        cap: 50,
        img: "aircraft/plane-04-turboprop-navy.png",
        desc: L("ELITE_LIFE_A_REGIONAL_TWIN_TURBOPROP_FOR"),
      },
      {
        id: "plane-05-superjumbo-white",
        name: L("ELITE_LIFE_IMPERIAL_SUPERJUMBO"),
        price: 350000000,
        upkeep: 780000,
        speed: "560 kt",
        cap: 120,
        img: "aircraft/plane-05-superjumbo-white.png",
        desc: L("ELITE_LIFE_A_DOUBLE_DECKER_SUPERJUMBO_WITH"),
      },
      {
        id: "plane-06-bizjet-black-red",
        name: L("ELITE_LIFE_RAVEN_PHANTOM_JET"),
        price: 52000000,
        upkeep: 130000,
        speed: "500 kt",
        cap: 14,
        img: "aircraft/plane-06-bizjet-black-red.png",
        desc: L("ELITE_LIFE_A_BLACK_AND_RED_EXECUTIVE"),
      },
      {
        id: "plane-07-regional-blue",
        name: L("ELITE_LIFE_AZURE_REGIONAL_JET"),
        price: 30000000,
        upkeep: 80000,
        speed: "450 kt",
        cap: 36,
        img: "aircraft/plane-07-regional-blue.png",
        desc: L("ELITE_LIFE_A_REGIONAL_JET_WITH_A"),
      },
      {
        id: "plane-08-cargo-purple",
        name: L("ELITE_LIFE_PARCEL_EXPRESS_FREIGHTER"),
        price: 42000000,
        upkeep: 105000,
        speed: "460 kt",
        cap: 6,
        img: "aircraft/plane-08-cargo-purple.png",
        desc: L("ELITE_LIFE_A_CARGO_FREIGHTER_FOR_MOVING"),
      },
      {
        id: "plane-09-supersonic-white",
        name: L("ELITE_LIFE_CONCORDE_CLASS_SUPERSONIC"),
        price: 250000000,
        upkeep: 600000,
        speed: "1,150 kt",
        cap: 40,
        img: "aircraft/plane-09-supersonic-white.png",
        desc: L("ELITE_LIFE_A_SUPERSONIC_JET_THAT_CROSSES"),
      },
      {
        id: "plane-10-bizjet-navy",
        name: L("ELITE_LIFE_MERIDIAN_NAVY_JET"),
        price: 48000000,
        upkeep: 120000,
        speed: "490 kt",
        cap: 14,
        img: "aircraft/plane-10-bizjet-navy.png",
        desc: L("ELITE_LIFE_A_MIDSIZE_EXECUTIVE_JET_WITH"),
      },
      {
        id: "plane-11-jumbo-blue",
        name: L("ELITE_LIFE_SKYLINE_JUMBO"),
        price: 420000000,
        upkeep: 860000,
        speed: "540 kt",
        cap: 140,
        img: "aircraft/plane-11-jumbo-blue.png",
        desc: L("ELITE_LIFE_A_FULL_SIZE_JUMBO_JET"),
      },
      {
        id: "plane-12-bizjet-black",
        name: L("ELITE_LIFE_ONYX_LIGHT_JET"),
        price: 18000000,
        upkeep: 52000,
        speed: "440 kt",
        cap: 8,
        img: "aircraft/plane-12-bizjet-black.png",
        desc: L("ELITE_LIFE_A_SLEEK_BLACK_LIGHT_JET"),
      },
    ],
    helicopters: [
      {
        id: "helicopter",
        name: L("ELITE_LIFE_ROTOR_R44"),
        price: 950000,
        upkeep: 4300,
        speed: "110 kt",
        cap: 4,
        img: "aircraft/heli-07-corporate-black.png",
        desc: L("ELITE_LIFE_A_LIGHT_UTILITY_HELICOPTER_THAT"),
      },
      {
        id: "news-heli",
        name: L("ELITE_LIFE_SKYLINE_NEWS_CHOPPER"),
        price: 1600000,
        upkeep: 7000,
        speed: "130 kt",
        cap: 5,
        img: "aircraft/heli-05-news-blue.png",
        desc: L("ELITE_LIFE_A_BLUE_AND_WHITE_BROADCAST"),
      },
      {
        id: "police-heli",
        name: L("ELITE_LIFE_SENTINEL_PATROL_HELI"),
        price: 1900000,
        upkeep: 8500,
        speed: "140 kt",
        cap: 6,
        img: "aircraft/heli-02-police-white.png",
        desc: L("ELITE_LIFE_WHITE_WITH_A_LIGHT_BAR"),
      },
      {
        id: "lifeflight",
        name: L("ELITE_LIFE_LIFEFLIGHT_120"),
        price: 2400000,
        upkeep: 11000,
        speed: "145 kt",
        cap: 6,
        img: "aircraft/heli-03-lifeflight-red.png",
        desc: L("ELITE_LIFE_A_RED_AIR_MEDICAL_HELICOPTER"),
      },
      {
        id: "air-ambulance",
        name: L("ELITE_LIFE_MEDEVAC_145"),
        price: 2600000,
        upkeep: 11500,
        speed: "150 kt",
        cap: 6,
        img: "aircraft/heli-08-air-ambulance-red.png",
        desc: L("ELITE_LIFE_THE_FASTER_AIR_AMBULANCE_SPEC"),
      },
      {
        id: "blackhawk",
        name: L("ELITE_LIFE_VALKYRIE_UH_S_UTILITY"),
        price: 2800000,
        upkeep: 12000,
        speed: "150 kt",
        cap: 12,
        img: "aircraft/heli-01-blackhawk-black.png",
        desc: L("ELITE_LIFE_A_MATTE_BLACK_UTILITY_HELICOPTER"),
      },
      {
        id: "surveillance-heli",
        name: L("ELITE_LIFE_BLACKWATCH_SURVEILLANCE"),
        price: 3100000,
        upkeep: 13500,
        speed: "155 kt",
        cap: 8,
        img: "aircraft/heli-04-fbi-black.png",
        desc: L("ELITE_LIFE_BLACK_QUIET_AND_FITTED_WITH"),
      },
      {
        id: "luxury-helicopter",
        name: L("ELITE_LIFE_NOCTURNE_EXECUTIVE"),
        price: 4500000,
        upkeep: 19000,
        speed: "155 kt",
        cap: 8,
        img: "aircraft/heli-09-corporate-green.png",
        desc: L("ELITE_LIFE_A_BLACK_AND_GOLD_EXECUTIVE"),
      },
      {
        id: "netjets-heli",
        name: L("ELITE_LIFE_NETJETS_SHUTTLE_12"),
        price: 4800000,
        upkeep: 19500,
        speed: "150 kt",
        cap: 12,
        img: "aircraft/heli-12-netjets-white.png",
        desc: L("ELITE_LIFE_A_WHITE_CORPORATE_SHUTTLE_THAT"),
      },
      {
        id: "klm-heli",
        name: L("ELITE_LIFE_KLM_EXECUTIVE_10"),
        price: 5200000,
        upkeep: 21000,
        speed: "160 kt",
        cap: 10,
        img: "aircraft/heli-10-klm-blue.png",
        desc: L("ELITE_LIFE_AIRLINE_BLUE_LIVERY_VIP_INTERIOR"),
      },
      {
        id: "h160-noir",
        name: L("ELITE_LIFE_AIRBUS_H160_NOIR"),
        price: 5800000,
        upkeep: 23000,
        speed: "155 kt",
        cap: 10,
        img: "aircraft/heli-11-airbus-black.png",
        desc: L("ELITE_LIFE_THE_NEWEST_EXECUTIVE_AIRFRAME_IN"),
      },
      {
        id: "apache",
        name: L("ELITE_LIFE_REAPER_AH_X_ATTACK"),
        price: 18500000,
        upkeep: 90000,
        speed: "160 kt",
        cap: 2,
        img: "aircraft/heli-06-apache-military.png",
        desc: L("ELITE_LIFE_A_DEMILITARISED_ATTACK_HELICOPTER_TWO"),
      },
    ],
  };
  // [mod] vehicle prices x2.25 (same multiplier as cars in the car dealers)
  Object.values(CATALOG).forEach((list) => list.forEach((v) => { v.price = Math.round(v.price * (window.VEHICLE_PRICE_MULT || 2.25)); }));

  const money = (n) =>
    typeof usd === "function"
      ? usd(n)
      : `$${Math.round(Number(n) || 0).toLocaleString("en-US")}`;
  const dots = () => (typeof DOTS !== "undefined" ? DOTS : "");
  const chev = () => (typeof CHEV !== "undefined" ? CHEV : "");
  const back = () => (typeof BACK_ICON !== "undefined" ? BACK_ICON : "&larr;");
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const fleet = () => {
    if (!Array.isArray(state.eliteVehicles)) state.eliteVehicles = [];
    return state.eliteVehicles;
  };
  const ownedBy = (kind) => fleet().filter((v) => v && v.kind === kind);
  const findDef = (kind, id) => (CATALOG[kind] || []).find((v) => v.id === id);

  /* Yearly showroom: every year each dealer shows a fresh random selection of its catalog. Most are new (the price
     moves a little with the market), some are used (lower condition, cheaper). Kept in state.eliteStock so the list does
     not change every time you open the shop; it is thrown away when you age up. */
  const yearNow = () => (state.birthYear || 0) + (state.age || 0);
  const ri = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
  const pickN = (arr, n) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a.slice(0, n);
  };
  const stockSize = (kind, total) => Math.min(total, kind === "sportbikes" ? 16 : Math.max(5, Math.round(total * 0.55)));
  const roundPrice = (n) => {
    const step = n > 20000 ? 100 : 10;
    return Math.max(50, Math.round(n / step) * step);
  };
  function showroom(kind) {
    const y = yearNow();
    if (!state.eliteStock || state.eliteStock.year !== y) state.eliteStock = { year: y, kinds: {} };
    const kinds = state.eliteStock.kinds;
    if (!kinds[kind]) {
      // any model can come up again, even one you already own: you can keep several of the same model
      const cat = CATALOG[kind] || [];
      kinds[kind] = pickN(cat, stockSize(kind, cat.length)).map((d) => {
        const used = Math.random() < 0.28,
          cond = used ? ri(45, 88) : 100,
          price = used
            ? roundPrice(d.price * (0.45 + (0.55 * cond) / 100) * (0.95 + Math.random() * 0.1))
            : roundPrice(d.price * (0.94 + Math.random() * 0.14));
        return { id: d.id, used, cond, price, qty: used || kind === "islands" ? 1 : ri(1, 3) };
      });
    }
    return kinds[kind];
  }
  const value = (v) => Math.max(0, Math.round((Number(v.price) || 0) * (0.55 + (Number(v.cond) || 100) / 300)));

  function openVehicleStore(kind) {
    const cat = CATS[kind];
    if (!cat) return openShopping();
    const have = (id) => ownedBy(kind).filter((v) => v.id === id).length;
    const stock = showroom(kind)
      .map((l) => ({ l, def: findDef(kind, l.id) }))
      .filter((x) => x.def && x.l.qty > 0);
    sTitle.textContent = cat.title;
    sSub.style.display = "none";
    sBack.innerHTML = back();
    sBack.onclick = () => openShopping();
    sList.innerHTML = stock.length
      ? `<div class="sec">${FL_I18N.L("ELITE_LIFE_IN_STOCK_FOR", { YEAR_NOW: yearNow() })}</div>` +
        stock
          .map(
            ({ l, def: v }, i) =>
              `<div class="row" data-elite-buy="${i}"><img src="${v.img}" alt="" style="object-fit:contain"><div class="t"><b>${esc(v.name)} <em>(${l.used ? `${kind === "islands" ? "Run-down" : FL_I18N.L("HOUSING_CARS_USED")} · ${l.cond}%` : kind === "islands" ? FL_I18N.L("ELITE_LIFE_READY") : FL_I18N.L("HOUSING_CARS_NEW")})</em></b><span>${money(l.price)} · ${esc(v.speed)} · ${v.cap} ${kind === "islands" ? "guests" : "seats"}${l.qty > 1 ? ` · ${l.qty} available` : ""}${have(v.id) ? FL_I18N.L("ELITE_LIFE_YOU_OWN", { HAVE: have(v.id) }) : ""}</span></div>${dots()}</div>`,
          )
          .join("") +
        `<div class="mm-foot" style="padding:10px 14px;text-align:left">${FL_I18N.L("ELITE_LIFE_THE_SHOWROOM_GETS_A_NEW")}</div>`
      : `<div class="row dis"><img src="${cat.icon}" alt=""><div class="t"><b>${FL_I18N.L("ELITE_LIFE_SOLD_OUT_FOR", { YEAR_NOW: yearNow() })}</b><span>${FL_I18N.L("ELITE_LIFE_COME_BACK_NEXT_YEAR_THE", { TO_LOWER_CASE: cat.short.toLowerCase() })}</span></div></div>`;
    sList.querySelectorAll("[data-elite-buy]").forEach((el) => {
      el.onclick = () => {
        const x = stock[Number(el.dataset.eliteBuy)];
        vehicleCard(x.def, kind, x.l);
      };
    });
    sList.scrollTop = 0;
    screen.classList.add("open");
  }

  function vehicleCard(def, kind, listing) {
    if (!def) return openVehicleStore(kind);
    const cat = CATS[kind];
    const l = listing || { used: false, cond: 100, price: def.price },
      cost = l.price;
    jCard({
      tag: cat.short,
      iconSrc: def.img,
      title: def.name,
      close: () => openVehicleStore(kind),
      lead: def.desc + (l.used ? FL_I18N.L("ELITE_LIFE_THIS_ONE_IS_USED_CONDITION", { COND: l.cond }) : ""),
      rows: [
        [FL_I18N.L("HOUSING_CARS_PRICE"), money(cost)],
        ...(l.used ? [[FL_I18N.L("HOUSING_CARS_CONDITION"), `${l.cond}%`]] : []),
        [kind === "islands" ? FL_I18N.L("HOUSING_CARS_SIZE_2") : L("ELITE_LIFE_TOP_SPEED"), def.speed],
        [kind === "islands" ? FL_I18N.L("ELITE_LIFE_GUESTS") : FL_I18N.L("ERA_ACTIVITIES_CAPACITY"), FL_I18N.L("ELITE_LIFE_PEOPLE", { CAP: def.cap })],
        [L("ELITE_LIFE_YEARLY_UPKEEP"), money(def.upkeep)],
      ],
      choices: [
        [
          L("ELITE_LIFE_BUY_IT", { MONEY: money(cost) }),
          () => {
            if (state.age < 18)
              return notice(L("JOBS_AND_TOO_YOUNG_2"), L("ELITE_LIFE_YOU_MUST_BE_AT_LEAST", { VALUE: kind === "islands" ? L("ELITE_LIFE_AN_ISLAND") : "a vehicle" }), null, true);
            const needLic = { boats: "boat", sportbikes: "motorcycle", planes: "pilot", helicopters: "heli" }[kind];
            if (needLic && window.FL_LICENSES && !FL_LICENSES.has(needLic)) return FL_LICENSES.need(needLic);
            if (state.money < cost)
              return notice(
                L("JOBS_AND_NOT_ENOUGH"),
                L("ELITE_LIFE_YOU_NEED_TO_BUY_THE", { MONEY: money(cost), ESC: esc(def.name) }),
                null,
                false,
              );
            state.money -= cost;
            l.qty = (Number(l.qty) || 1) - 1; // one unit sold; if units are left you can buy the same model again
            fleet().push({
              ...def,
              kind,
              value: def.price,
              cond: l.cond,
              bought: state.age,
              used: -1,
            });
            if (typeof chaChing === "function") chaChing();
            if (typeof renderStats === "function") renderStats();
            if (typeof say === "function") say(L("ELITE_LIFE_I_BOUGHT_A_FOR", { VALUE: l.used ? "used " : "", NAME: def.name, MONEY: money(cost) }));
            notice(
              FL_I18N.L("SMUGGLING_DELIVERED"),
              kind === "islands"
                ? L("ELITE_LIFE_IS_YOURS_FIND_IT_IN", { ESC: esc(def.name) })
                : L("ELITE_LIFE_THE_IS_YOURS_IT_IS", { ESC: esc(def.name) }),
              () => openVehicleStore(kind),
              true,
            );
          },
        ],
        [L("LIFE_AND_NOT_TODAY"), () => openVehicleStore(kind)],
      ],
    });
  }

  function openOwned() {
    const all = fleet();
    sTitle.textContent = L("ELITE_LIFE_GARAGE_MARINA_HANGAR");
    sSub.style.display = "none";
    sBack.innerHTML = back();
    sBack.onclick = () => openAssets();
    sList.innerHTML = all.length
      ? all
          .map(
            (v, i) =>
              `<div class="row" data-elite-owned="${i}"><img src="${v.img}" alt=""><div class="t"><b>${esc(v.name)}</b><span>${FL_I18N.L("ELITE_LIFE_CONDITION", { ESC: esc(CATS[v.kind] ? CATS[v.kind].short : FL_I18N.L("CARTEL_VEHICLE")), ROUND: Math.round(v.cond), MONEY: money(value(v)) })}</span></div>${dots()}</div>`,
          )
          .join("")
      : `<div class="row dis"><img src="boats/ship-06-superyacht-white.png" alt=""><div class="t"><b>${FL_I18N.L("ELITE_LIFE_NO_VEHICLES")}</b><span>${FL_I18N.L("ELITE_LIFE_VISIT_SHOPPING_TO_STOCK_YOUR")}</span></div></div>`;
    sList.querySelectorAll("[data-elite-owned]").forEach((el) => {
      el.onclick = () => ownedCard(all[Number(el.dataset.eliteOwned)]);
    });
    sList.scrollTop = 0;
    screen.classList.add("open");
  }

  function ownedCard(v) {
    if (!v) return openOwned();
    const label = CATS[v.kind] ? CATS[v.kind].short : FL_I18N.L("CARTEL_VEHICLE");
    jCard({
      tag: label,
      iconSrc: v.img,
      title: v.name,
      close: () => openOwned(),
      lead: L("ELITE_LIFE_YOUR_BOUGHT_AT_AGE", { TO_LOWER_CASE: label.toLowerCase(), BOUGHT: v.bought }),
      rows: [
        [L("ARTTHEFT_ESTIMATED_VALUE"), money(value(v))],
        [v.kind === "islands" ? FL_I18N.L("HOUSING_CARS_SIZE_2") : L("ELITE_LIFE_TOP_SPEED"), v.speed],
        [v.kind === "islands" ? FL_I18N.L("ELITE_LIFE_GUESTS") : FL_I18N.L("ERA_ACTIVITIES_CAPACITY"), FL_I18N.L("ELITE_LIFE_PEOPLE", { CAP: v.cap })],
        [L("ELITE_LIFE_YEARLY_UPKEEP"), money(v.upkeep)],
      ],
      bars: [[FL_I18N.L("HOUSING_CARS_CONDITION"), Math.max(1, Math.min(100, Number(v.cond) || 0))]],
      choices: [
        [
          v.kind === "islands" ? L("ELITE_LIFE_SPEND_A_DAY_THERE") : L("ELITE_LIFE_TAKE_IT_OUT"),
          () => {
            if (state.age < 18)
              return notice(L("JOBS_AND_TOO_YOUNG_2"), L("ELITE_LIFE_YOU_MUST_BE_AT_LEAST_2"), null, true);
            if (v.used === state.age)
              return notice(L("ELITE_LIFE_ALREADY_OUT"), L("ELITE_LIFE_YOU_ALREADY_TOOK_THE_OUT", { NAME: v.name }), null, true);
            v.used = state.age;
            if (typeof fx === "function") fx({ Happiness: typeof rint === "function" ? rint(3, 9) : 5 }, "");
            if (typeof say === "function") say(L("ELITE_LIFE_I_TOOK_MY_OUT_FOR", { NAME: v.name }));
            notice(
              L("ELITE_LIFE_WORTH_IT"),
              v.kind === "islands"
                ? L("ELITE_LIFE_YOU_SPENT_THE_DAY_ON", { ESC: esc(v.name) })
                : L("ELITE_LIFE_YOU_SPENT_THE_DAY_ON_2", { ESC: esc(v.name) }),
              () => openOwned(),
              true,
            );
          },
        ],
        [
          L("MILEV_RAIDERS_SELL_IT"),
          () => {
            const offer = Math.round(value(v) * 0.9);
            const sell = () => {
              const i = fleet().indexOf(v);
              if (i < 0) return;
              fleet().splice(i, 1);
              state.money += offer;
              if (typeof chaChing === "function") chaChing();
              if (typeof renderStats === "function") renderStats();
              if (typeof say === "function") say(L("ELITE_LIFE_I_SOLD_MY_FOR", { NAME: v.name, MONEY: money(offer) }));
              notice(FL_I18N.L("ACCOUNT_SECURITY_SOLD_2"), L("ELITE_LIFE_YOU_SOLD_THE_FOR", { ESC: esc(v.name), MONEY: money(offer) }), () => openOwned(), true);
            };
            if (typeof iosConfirm === "function")
              iosConfirm(L("MILEV_RAIDERS_SELL_IT"), L("ELITE_LIFE_SELL_YOUR_FOR", { ESC: esc(v.name), MONEY: money(offer) }), sell);
            else sell();
          },
        ],
      ],
    });
  }

  function addShoppingRows() {
    if (typeof isOldEra === "function" && isOldEra()) return;
    const rows =
      `<div class="sec">${FL_I18N.L("ELITE_LIFE_GARAGE_MARINA_HANGAR_2")}</div>` +
      Object.entries(CATS)
        .map(
          ([kind, cat]) =>
            `<div class="row" data-elite="${kind}"><img src="${cat.icon}" alt=""><div class="t"><b>${esc(cat.dealer)}</b><span>${esc(cat.desc)}</span></div>${chev()}</div>`,
        )
        .join("");
    // Quita los escaparates genéricos de la versión anterior.
    [...sList.querySelectorAll(".row")].forEach((row) => {
      const name = row.querySelector("b")?.textContent?.trim();
      if (name === "Skyline Aircraft Sales" || name === "Discount Aviation Dealer" || name === "Jones Boat Sales")
        row.remove();
    });
    const oldSec = [...sList.querySelectorAll(".sec")].find(
      (sec) => sec.textContent.trim() === "Specialty Vehicle Dealers",
    );
    if (oldSec) oldSec.remove();
    const brokers = [...sList.querySelectorAll(".sec")].find(
      (sec) => sec.textContent.trim() === "Real Estate Brokers",
    );
    if (brokers) brokers.insertAdjacentHTML("beforebegin", rows);
    else sList.insertAdjacentHTML("beforeend", rows);
    sList.querySelectorAll("[data-elite]").forEach((el) => {
      el.onclick = () => {
        if (typeof play === "function") play("choice");
        openVehicleStore(el.dataset.elite);
      };
    });
  }

  function addAssetsRow() {
    if (document.getElementById("eliteAssetsRow")) return;
    const html =
      `<div class="sec">${FL_I18N.L("ELITE_LIFE_GARAGE_MARINA_HANGAR_2")}</div>` +
      `<div class="row" id="eliteAssetsRow"><img src="boats/ship-06-superyacht-white.png" alt=""><div class="t"><b>${FL_I18N.L("ELITE_LIFE_GARAGE_MARINA")} &amp; ${FL_I18N.L("ELITE_LIFE_HANGAR")}</b><span>${FL_I18N.L("ELITE_LIFE_VEHICLE_IN_YOUR_COLLECTION", { LENGTH: fleet().length, VALUE: fleet().length === 1 ? "" : "s" })}</span></div>${chev()}</div>`;
    const misc = [...sList.querySelectorAll(".sec")].find((sec) => sec.textContent.trim() === "Misc.");
    if (misc) misc.insertAdjacentHTML("beforebegin", html);
    else sList.insertAdjacentHTML("beforeend", html);
    const row = document.getElementById("eliteAssetsRow");
    if (row) row.onclick = () => openOwned();
  }

  // Envolvemos Shopping y Assets una sola vez. Los otros módulos (joyas,
  // instrumentos) ya han envuelto estas funciones antes que nosotros.
  const shopping = window.openShopping;
  window.openShopping = function () {
    const result = shopping.apply(this, arguments);
    try {
      if (typeof sTitle !== "undefined" && sTitle.textContent === "SHOPPING") addShoppingRows();
    } catch (e) {
      console.warn("[elite-life] shopping", e);
    }
    return result;
  };

  const assets = window.openAssets;
  window.openAssets = function () {
    const result = assets.apply(this, arguments);
    try {
      if (typeof sTitle !== "undefined" && sTitle.textContent === "ASSETS") addAssetsRow();
    } catch (e) {
      console.warn("[elite-life] assets", e);
    }
    return result;
  };

  // Desgaste y mantenimiento anual.
  const ageButton = document.getElementById("ageBtn");
  if (ageButton)
    ageButton.addEventListener("click", () => {
      if (state && !state.dead) state.eliteStock = null; // new year, new showroom selection
      if (!state || state.dead || !fleet().length) return;
      let upkeep = 0;
      for (const v of fleet()) {
        v.cond = Math.max(0, (Number(v.cond) || 100) - (typeof rint === "function" ? rint(1, 4) : 2));
        upkeep += Number(v.upkeep) || 0;
      }
      if (upkeep) state.money = Math.max(0, state.money - upkeep);
    });

  // Nombres estables para las tiendas.
  state.shops ||= {};
  state.shops.boat ||= CATS.boats.dealer;
  state.shops.bike ||= CATS.sportbikes.dealer;
  state.shops.aircraft ||= CATS.planes.dealer;
  state.shops.heli ||= CATS.helicopters.dealer;
  state.shops.island ||= CATS.islands.dealer;

  window.FL_ELITE_LIFE = {
    CATALOG,
    openVehicleStore,
    openOwned,
    fleet,
  };
})();
