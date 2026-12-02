/**
 * ResilienceHub - Authoritative Disaster Preparedness & Management Knowledge Base
 * Sourced & aligned with NDMA, FEMA (Ready.gov), UN-SPIDER, and International Red Cross standards.
 */

const DISASTERS_DATA = {
    earthquake: {
        id: "earthquake",
        name: "Earthquake",
        icon: "🏚️",
        color: "from-amber-600 to-red-600",
        subtitle: "Sudden tectonic ruptures causing violent ground shaking with zero advance warning.",
        goldenRule: {
            title: "Universal Golden Rule: DROP, COVER, AND HOLD ON",
            text: "Never run outside while ground is shaking. Most injuries occur from falling bricks, shattering glass, and collapsing facades. Drop to hands and knees, take cover under a sturdy desk or interior wall, and protect your head."
        },
        voiceSummary: "In an earthquake, immediately drop, cover, and hold on. Avoid doorways and windows. After shaking ceases, check for gas leaks before using switches or open flames.",
        phases: {
            before: [
                {
                    title: "Structural Anchoring",
                    desc: "Fasten bookcases, heavy water heaters, wall mirrors, and large televisions to wall studs using heavy-duty L-brackets and nylon straps.",
                    badge: "Mitigation",
                    icon: "wrench"
                },
                {
                    title: "Identify Safe Interior Zones",
                    desc: "Locate sturdy tables or interior shear walls in every room. Ensure every family member knows where to drop if shaking begins suddenly.",
                    badge: "Planning",
                    icon: "home"
                },
                {
                    title: "Know Utility Shut-Offs",
                    desc: "Locate main gas valves, electrical circuit breaker panels, and water mains. Keep an adjustable wrench tethered near the gas meter.",
                    badge: "Safety",
                    icon: "sliders"
                }
            ],
            during: [
                {
                    title: "Indoors: Drop, Cover, Hold",
                    desc: "Get down beneath a heavy desk or table. Cover your head and neck with arms. If no table is nearby, crawl to an interior corner away from windows.",
                    badge: "Immediate Action",
                    icon: "shield"
                },
                {
                    title: "In a Vehicle: Pull Over Safely",
                    desc: "Stop safely away from overpasses, bridges, power poles, and large trees. Stay belted inside until shaking ceases.",
                    badge: "Transit",
                    icon: "car"
                },
                {
                    title: "Outdoors: Find Open Ground",
                    desc: "Move into an open clearing away from brick buildings, glass curtain facades, chimneys, utility wires, and sinkhole vulnerabilities.",
                    badge: "Open Area",
                    icon: "sun"
                }
            ],
            after: [
                {
                    title: "Sniff for Natural Gas Leaks",
                    desc: "If you smell rotten eggs or hear hissing, open windows, evacuate immediately, and shut the main gas valve. Never turn on light switches or matches.",
                    badge: "Critical Danger",
                    icon: "alert-triangle"
                },
                {
                    title: "Prepare for Strong Aftershocks",
                    desc: "Secondary quakes can collapse structures weakened by the primary tremor. Always put on sturdy shoes before walking through debris.",
                    badge: "Aftershocks",
                    icon: "activity"
                },
                {
                    title: "First Aid & Triage",
                    desc: "Check yourself and nearby victims for bleeding, fractures, and shock. Apply pressure to severe bleeds and call emergency rescue services.",
                    badge: "Medical",
                    icon: "heart-pulse"
                }
            ]
        }
    },

    flood: {
        id: "flood",
        name: "Floods & Flash Floods",
        icon: "🌊",
        color: "from-blue-600 to-cyan-700",
        subtitle: "Rapidly rising water levels inundating valleys, coastal zones, and low-lying urban drainage basins.",
        goldenRule: {
            title: "Universal Golden Rule: TURN AROUND, DON'T DROWN",
            text: "Just 6 inches of rapidly moving water can knock an adult off their feet. Just 12 inches can float a lightweight passenger vehicle, and 24 inches sweeps away SUVs and pickup trucks. Never drive through flooded roads."
        },
        voiceSummary: "Turn around, do not drown. Move immediately to high ground during flash flood warnings. Avoid wading in murky floodwater which contains pathogens and live downed electrical wires.",
        phases: {
            before: [
                {
                    title: "Elevation & Sump Check",
                    desc: "Inspect sump pumps and install backflow check valves on home sewage lines. Relocate essential documents and appliances to higher floors.",
                    badge: "Mitigation",
                    icon: "arrow-up-circle"
                },
                {
                    title: "Monitor River Basin Gauges",
                    desc: "Sign up for localized meteorological flash flood alerts. Know your zone's 100-year flood elevation and nearest elevated shelter.",
                    badge: "Awareness",
                    icon: "bell"
                },
                {
                    title: "Seal Foundation & Sandbags",
                    desc: "Stock clean sandbags and plastic sheeting to barricade low doorways and basement air-wells against sudden surface runoff.",
                    badge: "Defense",
                    icon: "layers"
                }
            ],
            during: [
                {
                    title: "Immediate Vertical Evacuation",
                    desc: "If water enters your dwelling, disconnect main electrical breakers if dry, and climb to the highest story or roof with your 72-hour Go-Bag.",
                    badge: "Evacuation",
                    icon: "arrow-up"
                },
                {
                    title: "Never Wade Through Flowing Water",
                    desc: "Hidden missing manhole covers, submerged razor wire, and energized power lines cause fatal entrapment and electrocution.",
                    badge: "Life-Saving",
                    icon: "alert-circle"
                },
                {
                    title: "Abandon Stalled Vehicles",
                    desc: "If your car stalls in rapidly rising water, abandon it immediately and seek high ground. Water rises around vehicles at exponential rates.",
                    badge: "Critical",
                    icon: "truck"
                }
            ],
            after: [
                {
                    title: "Strict Water Disinfection",
                    desc: "Municipal tap water is often contaminated with raw sewage and industrial runoff. Boil all drinking and cooking water for at least 3 minutes.",
                    badge: "Sanitation",
                    icon: "droplet"
                },
                {
                    title: "Inspect Electrical Panels",
                    desc: "Do not touch damp electrical appliances or fuse boxes until a licensed electrician certifies the structure is safe.",
                    badge: "Electrocution Risk",
                    icon: "zap-off"
                },
                {
                    title: "Mold Remediation & PPE",
                    desc: "Wear N95 masks, goggles, and rubber gloves when cleaning silt. Discard drywall and mattresses submerged in floodwater within 48 hours.",
                    badge: "Health",
                    icon: "shield"
                }
            ]
        }
    },

    cyclone: {
        id: "cyclone",
        name: "Cyclone & Hurricane",
        icon: "🌀",
        color: "from-teal-600 to-indigo-800",
        subtitle: "Massive tropical revolving storms packing destructive winds over 120 km/h, torrential rain, and storm surges.",
        goldenRule: {
            title: "Universal Golden Rule: BEWARE THE FALSE CALM OF THE EYE",
            text: "When the eye of the storm passes directly overhead, violent winds abruptly drop to total silence. Do not leave shelter! The reverse side of the storm will return in minutes with equal or greater destructive fury."
        },
        voiceSummary: "Board up windows, secure outdoor flying objects, and evacuate coastal storm surge zones before hurricane landfalls. Stay sheltered inside an interior room without windows.",
        phases: {
            before: [
                {
                    title: "Window & Shutter Armor",
                    desc: "Install hurricane storm shutters or precut 5/8-inch exterior-grade plywood over all windows and glass sliding doors.",
                    badge: "Fortification",
                    icon: "shield-alert"
                },
                {
                    title: "Clear Yard Projectiles",
                    desc: "Trim dead tree branches near roofs and bring patio furniture, trash bins, flower pots, and bicycles indoors to prevent deadly flying debris.",
                    badge: "Debris Prevention",
                    icon: "scissors"
                },
                {
                    title: "Fill Fuel Tanks & Water",
                    desc: "Top up vehicle fuel tanks and municipal bathtubs with clean water for non-potable sanitation use before power grids shut down.",
                    badge: "Resource Reserve",
                    icon: "fuel"
                }
            ],
            during: [
                {
                    title: "Shelter in Interior Safe Room",
                    desc: "Stay away from glass windows and skylights. Retreat to the most interior windowless bathroom, hallway, or walk-in closet on the lowest floor.",
                    badge: "Safe Haven",
                    icon: "box"
                },
                {
                    title: "Disconnect Large Electronics",
                    desc: "Lightning strikes and grid surges can ruin appliances or spark house fires. Unplug major electronics and rely on battery radios.",
                    badge: "Fire Defense",
                    icon: "power-off"
                },
                {
                    title: "Track Radio Advisories",
                    desc: "Keep a hand-crank or battery-powered NOAA / national meteorological radio tuned continuously for storm eye tracking and flood surges.",
                    badge: "Information",
                    icon: "radio"
                }
            ],
            after: [
                {
                    title: "Watch for Downed Lines",
                    desc: "Assume all fallen electrical cables are energized. Maintain at least a 35-foot perimeter and notify emergency utility crews immediately.",
                    badge: "Fatal Hazard",
                    icon: "zap"
                },
                {
                    title: "Generator Carbon Monoxide Warning",
                    desc: "Operate fuel generators ONLY outdoors, at least 20 feet away from windows, doors, and vents. Never run generators inside a garage.",
                    badge: "Toxin Prevention",
                    icon: "wind"
                },
                {
                    title: "Document Damage for Claims",
                    desc: "Photograph structural damage to roof shingles, siding, and interiors before initiating cleanup for insurance claims and government relief.",
                    badge: "Recovery",
                    icon: "camera"
                }
            ]
        }
    },

    tsunami: {
        id: "tsunami",
        name: "Tsunami",
        icon: "🌊⚠️",
        color: "from-cyan-700 to-blue-900",
        subtitle: "A series of catastrophic ocean wave crests triggered by submarine earthquakes or volcanic caldera collapses.",
        goldenRule: {
            title: "Universal Golden Rule: RUN TO HIGH GROUND ON NATURE'S WARNING",
            text: "If you feel a strong earthquake near the coast or notice the ocean water suddenly receding exposing the sea floor, DO NOT WAIT for sirens. Run immediately inland and uphill at least 100 feet above sea level or 2 miles away."
        },
        voiceSummary: "If ocean water pulls back unnaturally or ground shakes strongly near the shore, run immediately to high ground. Tsunamis are a series of waves, and subsequent surges are frequently larger.",
        phases: {
            before: [
                {
                    title: "Know Evacuation Incline Routes",
                    desc: "Map pedestrian evacuation routes leading to hills or designated reinforced vertical tsunami towers at least 100 feet above high-tide level.",
                    badge: "Route Mapping",
                    icon: "trending-up"
                },
                {
                    title: "Recognize Natural Indicators",
                    desc: "Educate family on natural alarms: unusual ocean roar, abnormal tide retreat, or grounded vessels tilting in dry harbor floors.",
                    badge: "Sensory Cues",
                    icon: "eye"
                },
                {
                    title: "Prepare Rapid Foot Bag",
                    desc: "Keep a streamlined, lightweight Go-Bag near your exit door with waterproofed IDs, high-calorie bars, and comfortable trail footwear.",
                    badge: "Preparedness",
                    icon: "backpack"
                }
            ],
            during: [
                {
                    title: "Flee Immediately on Foot",
                    desc: "Roads will jam instantly. Run uphill on foot immediately. Every minute counts between tectonic rupture and coastal inundation.",
                    badge: "Instant Flee",
                    icon: "navigation"
                },
                {
                    title: "Vertical Evacuation Alternative",
                    desc: "If trapped without high ground, seek the 4th story or higher of a modern reinforced steel/concrete building or tsunami rescue tower.",
                    badge: "Last Resort",
                    icon: "building"
                },
                {
                    title: "Do Not Stand to Watch Waves",
                    desc: "Tsunami waves move across deep ocean at jetliner speeds (800 km/h) and surge ashore with immense hydrostatic force. If you see it, you cannot outrun it.",
                    badge: "Fatal Trap",
                    icon: "alert-octagon"
                }
            ],
            after: [
                {
                    title: "Stay on High Ground for Hours",
                    desc: "The first wave is rarely the largest. Secondary and tertiary surges can arrive 30 to 90 minutes apart for up to 12 hours.",
                    badge: "Multiple Waves",
                    icon: "clock"
                },
                {
                    title: "Avoid Coastal Inundation Zone",
                    desc: "The returning backwash sweeps buildings, toxic chemicals, and vehicles into the sea. Maintain high ground until civil defense sounds all-clear.",
                    badge: "Backwash Hazard",
                    icon: "anchor"
                },
                {
                    title: "Listen to Official Radio",
                    desc: "Monitor maritime safety broadcasts for damage assessments and established emergency supply distribution centers.",
                    badge: "Coordination",
                    icon: "radio"
                }
            ]
        }
    },

    wildfire: {
        id: "wildfire",
        name: "Wildfire & Bushfire",
        icon: "🔥",
        color: "from-orange-600 to-red-800",
        subtitle: "Fast-moving brush and forest fires driven by wind, extreme dryness, and airborne ember storms.",
        goldenRule: {
            title: "Universal Golden Rule: EVACUATE EARLY — EMBERS FLY MILES AHEAD",
            text: "Do not wait for fire trucks or flames to be visible on your street. Blown embers ignite homes miles ahead of the flame front. When evacuation notices reach Level 2 (Be Set) or Level 3 (Go Now), leave immediately."
        },
        voiceSummary: "Clear 30 feet of defensible space around your home. Evacuate immediately when ordered. Wear N95 respirators to avoid inhaling particulate matter and smoke toxins.",
        phases: {
            before: [
                {
                    title: "30-Foot Defensible Space",
                    desc: "Clear dry pine needles, leaves, dead branches, and firewood piles within 30 feet of exterior home walls and wooden decks.",
                    badge: "Defensible Space",
                    icon: "shield"
                },
                {
                    title: "Screen Attic Vents",
                    desc: "Cover exterior attic and foundation vents with 1/8-inch corrosion-resistant metal mesh to block burning ember penetration.",
                    badge: "Ember Defense",
                    icon: "grid"
                },
                {
                    title: "Equip N95 / P100 Respirators",
                    desc: "Stock certified N95 or P100 respirators and airtight goggles for each household member to prevent acute smoke inhalation.",
                    badge: "Respiratory Health",
                    icon: "smile"
                }
            ],
            during: [
                {
                    title: "Pre-Evacuation House Prep",
                    desc: "Shut all windows, doors, and fireplace dampers. Turn on exterior and interior porch lights so firefighters can see the house through heavy smoke.",
                    badge: "Visibility",
                    icon: "lightbulb"
                },
                {
                    title: "Wear Full Cotton/Wool Clothing",
                    desc: "Synthetic fabrics melt onto human skin when exposed to radiant heat. Wear heavy denim, 100% cotton long-sleeves, leather gloves, and boots.",
                    badge: "Thermal Defense",
                    icon: "user-check"
                },
                {
                    title: "Drive with Low Beams & Closed Vents",
                    desc: "Set car ventilation to Recirculate Air mode. Drive calmly with low headlights on, yielding to inbound emergency water tankers.",
                    badge: "Escape Route",
                    icon: "car"
                }
            ],
            after: [
                {
                    title: "Inspect Roof & Gutters for Embers",
                    desc: "Smoldering embers can hide in rain gutters or eaves for hours before bursting into flames. Check attic spaces with a flashlight.",
                    badge: "Flare-Up Check",
                    icon: "search"
                },
                {
                    title: "Test Drinking Water",
                    desc: "Wildfires can melt plastic municipal pipes, introducing toxic benzene and volatile organics into domestic tap water. Use bottled water.",
                    badge: "Toxin Hazard",
                    icon: "droplet"
                },
                {
                    title: "Air Quality Management",
                    desc: "Run HEPA air purifiers inside the house and keep windows sealed until local Air Quality Index (AQI) drops below hazardous thresholds.",
                    badge: "Air Quality",
                    icon: "wind"
                }
            ]
        }
    },

    landslide: {
        id: "landslide",
        name: "Landslide & Mudflow",
        icon: "⛰️",
        color: "from-stone-600 to-amber-900",
        subtitle: "Sudden downward movement of rock, earth, and debris triggered by heavy rainfall or seismic tremors.",
        goldenRule: {
            title: "Universal Golden Rule: LISTEN FOR CRACKING TREES & ROARING RUSH",
            text: "A rumbling sound that increases in volume or the cracking of timber indicates an advancing mudslide. Move quickly out of the direct debris chute by running sideways perpendicular to the slope, not downward."
        },
        voiceSummary: "Stay alert during intense rains on hilly terrain. If a landslide approaches, escape laterally away from the debris flow path or curl into a tight ball protecting your head.",
        phases: {
            before: [
                {
                    title: "Slope Movement Observation",
                    desc: "Watch for stuck doors, widening cracks in foundation walls, tilted utility poles, and fresh bulging soil on retaining walls.",
                    badge: "Early Symptoms",
                    icon: "alert-triangle"
                },
                {
                    title: "Flexible Utility Pipe Fittings",
                    desc: "Install flexible gas and water pipe couplings that resist breakage during subtle ground shifting on steep slopes.",
                    badge: "Plumbing",
                    icon: "tool"
                },
                {
                    title: "Plant Deep-Rooted Vegetation",
                    desc: "Plant native shrubs and trees on slopes to absorb water and stabilize surface soil cohesion during torrential monsoon seasons.",
                    badge: "Erosion Control",
                    icon: "feather"
                }
            ],
            during: [
                {
                    title: "Evacuate Debris Path Horizontally",
                    desc: "Move immediately perpendicular to the downhill slide direction. Never attempt to outrun a mudflow downhill.",
                    badge: "Lateral Escape",
                    icon: "arrow-right"
                },
                {
                    title: "Curl into Protective Ball",
                    desc: "If escape is impossible, curl into a tight ball under sturdy furniture and protect your skull and neck with both arms.",
                    badge: "Impact Cushion",
                    icon: "shield"
                },
                {
                    title: "Avoid River Channels & Low Swales",
                    desc: "Mudflows channel through natural stream valleys at terrifying speeds, carrying boulders and sheared trees.",
                    badge: "Choke Point",
                    icon: "alert-octagon"
                }
            ],
            after: [
                {
                    title: "Beware Secondary Slides",
                    desc: "The slope remains unstable. Heavy rainfall or subsequent tremors frequently trigger secondary slumps on sheared hillsides.",
                    badge: "Instability",
                    icon: "layers"
                },
                {
                    title: "Check Damaged Foundations",
                    desc: "Examine chimney flues, retaining walls, and soil underneath concrete slabs before reoccupying the building.",
                    badge: "Inspection",
                    icon: "check-square"
                },
                {
                    title: "Report Broken Gas & Utility Lines",
                    desc: "Alert public works immediately of ruptured water mains and fractured gas pipelines to prevent slope erosion and fires.",
                    badge: "Public Safety",
                    icon: "phone"
                }
            ]
        }
    },

    industrial: {
        id: "industrial",
        name: "Chemical & Industrial Hazards",
        icon: "☣️",
        color: "from-purple-700 to-slate-900",
        subtitle: "Toxic vapor releases, petrochemical refinery explosions, and hazardous materials spills.",
        goldenRule: {
            title: "Universal Golden Rule: SHELTER-IN-PLACE OR MOVE UPWIND & UPHILL",
            text: "Toxic gas plumes travel with wind currents and pool in low-lying trenches. Determine wind direction immediately. Evacuate crosswind and upwind. If sheltering indoors, seal all doors and windows with plastic sheeting and duct tape."
        },
        voiceSummary: "Move upwind and crosswind from chemical releases. If told to shelter in place, turn off HVAC units, seal rooms with duct tape, and breathe through damp cloth.",
        phases: {
            before: [
                {
                    title: "Stock Plastic & Heavy Duct Tape",
                    desc: "Prepare pre-cut heavy 4-mil to 6-mil plastic sheeting and high-adhesion duct tape to seal doors, windows, and vents in your designated safe room.",
                    badge: "Safe Room Prep",
                    icon: "package"
                },
                {
                    title: "Locate Industrial Neighbors",
                    desc: "Identify whether you live downwind of chemical manufacturing plants, railroad freight corridors, or petroleum storage facilities.",
                    badge: "Zoning Knowledge",
                    icon: "map-pin"
                },
                {
                    title: "Stock Full-Face / Escape Masks",
                    desc: "Equip household with chemical escape hoods or activated carbon respiratory masks certified against organic vapors and acid gases.",
                    badge: "Protection",
                    icon: "shield"
                }
            ],
            during: [
                {
                    title: "Turn Off All Air Conditioning",
                    desc: "Shut down forced-air heating, ventilation, air conditioning (HVAC) systems, and close fireplace dampers to stop pulling in contaminated ambient air.",
                    badge: "Vent Isolation",
                    icon: "power"
                },
                {
                    title: "Seal Safe Room Perimeter",
                    desc: "Tape plastic sheets over windows, exhaust fans, and doorways. Place damp towels along the gaps beneath entry doors.",
                    badge: "Airtight Seal",
                    icon: "maximize-2"
                },
                {
                    title: "Breathe Through Wet Cloth",
                    desc: "If gas enters the room, place a damp, folded cotton cloth over your nose and mouth to absorb and filter water-soluble toxic particles.",
                    badge: "Emergency Breathing",
                    icon: "filter"
                }
            ],
            after: [
                {
                    title: "Wait for All-Clear Before Unsealing",
                    desc: "Do not leave your sealed room until local civil defense or fire commanders confirm the airborne vapor plume has dissipated.",
                    badge: "Decontamination",
                    icon: "clock"
                },
                {
                    title: "Aerate Structure Thoroughly",
                    desc: "Once the outdoor air is confirmed safe, open all doors and windows and run fans to purge lingering trace vapors from interior rooms.",
                    badge: "Ventilation",
                    icon: "wind"
                },
                {
                    title: "Shower & Discard Exposed Clothes",
                    desc: "Remove contaminated clothing, double-bag it in airtight plastic, and wash body thoroughly with lukewarm water and mild soap.",
                    badge: "Decontamination",
                    icon: "droplet"
                }
            ]
        }
    },

    heatwave: {
        id: "heatwave",
        name: "Extreme Heatwave",
        icon: "☀️",
        color: "from-amber-500 to-rose-700",
        subtitle: "Prolonged periods of dangerously high temperatures and humidity exceeding human thermal regulation limits.",
        goldenRule: {
            title: "Universal Golden Rule: RECOGNIZE HEAT STROKE AS A MEDICAL EMERGENCY",
            text: "Heat exhaustion features heavy sweating and cold pale skin. But Heat Stroke occurs when the body stops sweating, core temperature exceeds 104°F (40°C), and confusion or unconsciousness sets in. Call emergency immediately and cool the person with ice water!"
        },
        voiceSummary: "Drink abundant water before feeling thirsty. Never leave children or pets in cars. Recognize the life-threatening signs of heat stroke.",
        phases: {
            before: [
                {
                    title: "Install Thermal Window Shades",
                    desc: "Hang insulated blackout drapes or reflective solar film on east and west-facing windows to deflect infrared solar radiation.",
                    badge: "Insulation",
                    icon: "sun"
                },
                {
                    title: "Locate Public Cooling Centers",
                    desc: "Identify community air-conditioned cooling shelters, public libraries, or shopping centers where vulnerable residents can spend hot afternoons.",
                    badge: "Cooling Centers",
                    icon: "map-pin"
                },
                {
                    title: "Stock Electrolyte Packs",
                    desc: "Ensure reserves of Oral Rehydration Salts (ORS) or electrolyte solutions to replenish vital potassium and sodium lost through heavy perspiration.",
                    badge: "Hydration",
                    icon: "droplet"
                }
            ],
            during: [
                {
                    title: "Hydrate Constantly (No Alcohol)",
                    desc: "Drink 2 to 4 glasses of cool water every hour during peak heat. Avoid caffeinated energy drinks, heavy sugary sodas, and alcohol.",
                    badge: "Electrolyte Balance",
                    icon: "coffee"
                },
                {
                    title: "Avoid Direct Midday Sun (11am - 4pm)",
                    desc: "Reschedule strenuous physical labor or sports activities for early dawn or late twilight when wet-bulb temperatures are lower.",
                    badge: "Peak Avoidance",
                    icon: "clock"
                },
                {
                    title: "Never Leave Anyone in Parked Cars",
                    desc: "In just 10 minutes, a parked vehicle's interior can reach 125°F (51°C) even with windows cracked, causing fatal hyperthermia in infants and pets.",
                    badge: "Zero Tolerance",
                    icon: "alert-octagon"
                }
            ],
            after: [
                {
                    title: "Rapid Active Cooling for Victims",
                    desc: "If someone displays confusion or dry skin, move them into shade, loosen tight clothing, and place ice packs or cold wet towels on armpits, neck, and groin.",
                    badge: "Life-Saving First Aid",
                    icon: "thermometer"
                },
                {
                    title: "Check on Elderly Neighbors",
                    desc: "Elderly persons and those with cardiovascular conditions cannot regulate body heat efficiently. Check on vulnerable neighbors twice daily.",
                    badge: "Community Care",
                    icon: "users"
                },
                {
                    title: "Gradual Re-acclimatization",
                    desc: "Allow your body to recover in cool, climate-controlled environments for several days before returning to intense outdoor physical exertion.",
                    badge: "Recovery",
                    icon: "activity"
                }
            ]
        }
    }
};

/**
 * 72-Hour "Go-Bag" Survival Kit Inventory Data
 */
const SURVIVAL_KIT_ITEMS = [
    // Water & Food
    { id: "item_water", name: "Potable Drinking Water (1 gallon / 4L per person/day)", category: "water_food", priority: "Critical", defaultQty: "3 Gallons", familyScalable: true },
    { id: "item_food", name: "High-Calorie Non-Perishable Food Bars & Canned Meals", category: "water_food", priority: "Critical", defaultQty: "72h Supply", familyScalable: true },
    { id: "item_purifier", name: "Water Purification Tablets or Compact Straw Filter", category: "water_food", priority: "High", defaultQty: "1 Box", familyScalable: false },
    { id: "item_can_opener", name: "Manual Can Opener & Lightweight Utensils", category: "water_food", priority: "Medium", defaultQty: "1 Set", familyScalable: false },

    // First Aid & Medical
    { id: "item_first_aid_kit", name: "Comprehensive Trauma First Aid Kit (Bandages, Gauze, Tourniquet)", category: "first_aid", priority: "Critical", defaultQty: "1 Kit", familyScalable: false },
    { id: "item_prescription", name: "7-Day Supply of Essential Prescription Medications", category: "first_aid", priority: "Critical", defaultQty: "7 Days", familyScalable: true },
    { id: "item_antiseptic", name: "Antiseptic Wipes, Povidone-Iodine, & Burn Gel", category: "first_aid", priority: "High", defaultQty: "1 Pouch", familyScalable: false },
    { id: "item_masks", name: "N95 / P100 Particulate Respirator Masks (Smoke & Pathogen)", category: "first_aid", priority: "High", defaultQty: "2 per Person", familyScalable: true },
    { id: "item_pain_relievers", name: "OTC Pain Relievers (Acetaminophen / Ibuprofen) & Antihistamines", category: "first_aid", priority: "Medium", defaultQty: "1 Bottle", familyScalable: false },

    // Tools, Power & Communication
    { id: "item_radio", name: "Emergency Hand-Crank / Solar NOAA Meteorological Radio", category: "tools", priority: "Critical", defaultQty: "1 Unit", familyScalable: false },
    { id: "item_flashlight", name: "High-Lumen Waterproof LED Flashlight + Spare Batteries", category: "tools", priority: "Critical", defaultQty: "2 Units", familyScalable: false },
    { id: "item_powerbank", name: "20,000mAh Rugged Power Bank with Charging Cables", category: "tools", priority: "High", defaultQty: "1-2 Units", familyScalable: false },
    { id: "item_whistle", name: "High-Decibel Pealess Emergency Whistle (120dB)", category: "tools", priority: "Critical", defaultQty: "1 per Person", familyScalable: true },
    { id: "item_multitool", name: "Heavy-Duty Multi-Tool with Pliers, Blade & Wire Cutters", category: "tools", priority: "High", defaultQty: "1 Unit", familyScalable: false },
    { id: "item_duct_tape", name: "Heavy-Duty Duct Tape (10 yards) & Paracord (50 ft)", category: "tools", priority: "Medium", defaultQty: "1 Roll", familyScalable: false },
    { id: "item_blankets", name: "Mylar Thermal Space Blankets (Hypothermia Prevention)", category: "tools", priority: "High", defaultQty: "1 per Person", familyScalable: true },
    { id: "item_gloves", name: "Sturdy Leather Work Gloves (Debris Protection)", category: "tools", priority: "Medium", defaultQty: "1 Pair/Adult", familyScalable: true },

    // Sanitation & Hygiene
    { id: "item_wet_wipes", name: "Moist Towelettes & Heavy Antiseptic Wet Wipes", category: "sanitation", priority: "High", defaultQty: "2 Packs", familyScalable: false },
    { id: "item_garbage_bags", name: "Heavy Duty Contractor Trash Bags & Plastic Ties (Sanitation)", category: "sanitation", priority: "High", defaultQty: "10 Bags", familyScalable: false },
    { id: "item_soap_sanitizer", name: "Liquid Soap & 70% Alcohol Hand Sanitizer Bottles", category: "sanitation", priority: "High", defaultQty: "2 Bottles", familyScalable: false },
    { id: "item_feminine_infant", name: "Feminine Hygiene Products, Baby Diapers & Formula (If Applicable)", category: "sanitation", priority: "Critical", defaultQty: "3-Day Pack", familyScalable: true },

    // Documents & Cash
    { id: "item_waterproof_docs", name: "Waterproof Pouch with Copies of Passports, IDs, Deeds & Insurance", category: "documents", priority: "Critical", defaultQty: "1 Pouch", familyScalable: false },
    { id: "item_cash", name: "Emergency Cash in Small Bills ($1, $5, $10 or ₹100, ₹200) - ATMs will be down", category: "documents", priority: "Critical", defaultQty: "Small Bills", familyScalable: false },
    { id: "item_paper_contacts", name: "Laminated Paper Contact List of Family & Out-of-Area Relatives", category: "documents", priority: "Critical", defaultQty: "1 Card", familyScalable: false }
];

/**
 * Emergency Helplines & Rescue Hotlines (India Only)
 */
const EMERGENCY_CONTACTS = {
    in: [
        { name: "National Emergency Universal Service", number: "112", desc: "Single number for Police, Fire, and Ambulance", icon: "phone-call", highlight: true },
        { name: "National Disaster Response Force (NDRF)", number: "1078", desc: "Specialized flood, earthquake, and collapse rescue forces", icon: "shield-alert", highlight: true },
        { name: "Disaster Management Cell (State Control Room)", number: "1070", desc: "State-level emergency coordination", icon: "building", highlight: false },
        { name: "Police Assistance Hotline", number: "100", desc: "Direct law enforcement dispatch", icon: "shield", highlight: false },
        { name: "Fire & Rescue Brigade", number: "101", desc: "Structural fires, toxic gas leaks, and entrapment", icon: "flame", highlight: false },
        { name: "Emergency Medical Ambulance", number: "108", desc: "Trauma transport & life support", icon: "heart-pulse", highlight: false },
        { name: "Indian Red Cross Society", number: "011-23716441", desc: "Humanitarian relief and blood banking", icon: "cross", highlight: false },
        { name: "National Poison Information Center (AIIMS)", number: "1800-116-117", desc: "Toxic chemical and poison treatment guidance", icon: "alert-triangle", highlight: false }
    ]
};

/**
 * Interactive Readiness Drill Simulator Scenarios
 */
const DRILL_SCENARIOS = [
    {
        id: 1,
        title: "Scenario 1: Flash Flood Roadway Dilemma",
        question: "You are driving home during a heavy thunderstorm and approach a dip in the road covered by rushing murky water. The water appears only about 6 inches deep, and you are driving a heavy SUV. What should you do?",
        options: [
            "Shift to 4-wheel drive and accelerate rapidly to push through the water.",
            "Turn your vehicle around immediately and seek an alternate elevated route.",
            "Wait on the bridge until another car drives across to test the depth.",
            "Drive along the center median where the pavement is highest."
        ],
        correctIndex: 1,
        explanation: "CORRECT! As little as 6 inches of rapidly moving water can sweep an adult off their feet, and 12 inches can float most passenger cars. Murky water also conceals collapsed bridge spans, open storm drains, and washed-away pavement. Never drive through flooded roadways: 'Turn Around, Don't Drown!'"
    },
    {
        id: 2,
        title: "Scenario 2: High-Rise Earthquake Reaction",
        question: "You are on the 10th floor of a modern office tower when severe earthquake shaking begins. People around you start panicking and rushing towards the stairwells and elevators. What is your correct immediate response?",
        options: [
            "Sprint to the nearest elevator to reach ground floor as fast as possible.",
            "Drop immediately to your hands and knees under a heavy conference desk, cover your head, and hold on until shaking stops.",
            "Run into the hallway stairwell to exit the building immediately.",
            "Stand upright in an interior doorway and hold onto the door jamb."
        ],
        correctIndex: 1,
        explanation: "CORRECT! Running during an earthquake is the leading cause of trauma and fractures. Elevators will lose power or jam in elevator shafts. In modern buildings, doorways are not stronger than walls and offer no protection from falling light fixtures or ceiling tiles. Always Drop, Cover, and Hold On beneath heavy furniture until ground motion ends completely."
    },
    {
        id: 3,
        title: "Scenario 3: Post-Quake Gas Odor",
        question: "After an earthquake, the tremors stop. You are uninjured, but you smell rotten eggs (the odorant added to natural gas) inside your kitchen. It is nighttime and pitch dark. What is your immediate sequence of actions?",
        options: [
            "Turn on the kitchen light switch to inspect where the gas pipe cracked.",
            "Light a candle so you can see your way down to the basement to inspect the furnace.",
            "Open windows, do NOT touch any electrical switches or matches, evacuate the house immediately, and shut the main outdoor gas meter.",
            "Call the gas company on your home landline phone while standing in the kitchen."
        ],
        correctIndex: 2,
        explanation: "CORRECT! Turning on a light switch, dialing an older landline, or striking a candle can generate a tiny electrical spark that can ignite accumulated natural gas vapors into a catastrophic explosion. Never touch electrical switches. Evacuate outdoors immediately, shut off the gas valve if safe, and make emergency calls from outside."
    },
    {
        id: 4,
        title: "Scenario 4: Approaching Wildfire Smoke",
        question: "A wildfire is burning in dry hills 5 miles away. Winds shift sharply towards your subdivision. You have NOT received an official evacuation order yet, but thick smoke is descending and small burning embers are blowing onto your lawn. What should you do?",
        options: [
            "Wait until local police drive down your street with a loudspeaker before doing anything.",
            "Climb onto your roof with a garden hose to spray the shingles until the fire passes.",
            "Load your packed Go-Bags, lock up, shut all doors/windows, and evacuate immediately while escape routes remain open.",
            "Retreat to your basement and seal all window cracks with damp towels."
        ],
        correctIndex: 2,
        explanation: "CORRECT! Windblown embers ignite structures miles ahead of the main fire front. Waiting for official door-to-door orders often results in deadly traffic gridlocks on smoke-choked two-lane roads. Evacuating early while roads are clear is the single most effective wildfire survival decision. Never shelter in a basement during a wildfire (basements trap oxygen-depleted gases and smoke)."
    },
    {
        id: 5,
        title: "Scenario 5: Recognizing Severe Heat Stroke",
        question: "During an intense 110°F (43°C) heatwave, a companion working outdoors suddenly stops sweating, their skin turns hot and flushed red, and they begin speaking incoherently. What is the diagnosis and priority action?",
        options: [
            "Heat cramps; give them a cold caffeinated soda and let them rest in their car.",
            "Heat stroke (a life-threatening medical emergency); call emergency rescue immediately and cool their body aggressively with ice water or wet sheets.",
            "Mild dehydration; have them drink 2 liters of plain water rapidly.",
            "Sunburn; apply aloe vera and have them walk home."
        ],
        correctIndex: 1,
        explanation: "CORRECT! Cessation of sweating accompanied by hot skin and mental confusion signifies Heat Stroke, where the brain's thermoregulatory center fails. Core body temperatures rapidly exceed 104°F (40°C), causing irreversible brain damage or cardiac arrest within minutes. Aggressive rapid cooling (cold water immersion, ice on groin/neck/armpits) and emergency 911/112 paramedic dispatch is urgent!"
    }
];

/**
 * Simulated Real-Time Global Incidents for the Leaflet Hazard Map
 */
const MAP_HAZARDS = [
    {
        id: "haz_1",
        type: "earthquake",
        title: "M6.3 Offshore Seismic Tremor",
        location: "Honshu Coast, Japan",
        lat: 36.8,
        lng: 141.2,
        severity: "Warning",
        magnitude: "6.3 Mww",
        depth: "32 km",
        time: "18 mins ago",
        status: "Active Monitoring",
        advisory: "Coastal seismic event detected. Minor sea-level oscillations observed. Coastal residents urged to stay alert."
    },
    {
        id: "haz_2",
        type: "cyclone",
        title: "Super Cyclonic Storm 'Varuna'",
        location: "Bay of Bengal (Heading to Odisha/Andhra Coast)",
        lat: 17.5,
        lng: 85.8,
        severity: "Warning",
        magnitude: "Cat 4 (175 km/h)",
        depth: "Surface",
        time: "32 mins ago",
        status: "Landfall in 14 Hours",
        advisory: "NDRF teams deployed in 8 coastal districts. Total evacuation of low-lying hamlets within 5km of shoreline ordered."
    },
    {
        id: "haz_3",
        type: "wildfire",
        title: "Sierra Foothills Wildfire Cluster",
        location: "Central California, USA",
        lat: 37.9,
        lng: -120.4,
        severity: "Warning",
        magnitude: "14,500 Acres (12% Contained)",
        depth: "Surface",
        time: "45 mins ago",
        status: "Level 3 Evacuation",
        advisory: "Zero containment on northern flank. Red Flag Warning in effect with 45 mph gusting offshore winds."
    },
    {
        id: "haz_4",
        type: "flood",
        title: "Danube Basin Flash Inundation",
        location: "Central Europe (Bratislava - Vienna corridor)",
        lat: 48.1,
        lng: 17.1,
        severity: "Watch",
        magnitude: "Peak Gauge: +4.8m above flood stage",
        depth: "Surface",
        time: "1 hr ago",
        status: "Rising Waters",
        advisory: "Retention basins overflowing. Emergency sandbag dikes deployed along historical riverfront sectors."
    },
    {
        id: "haz_5",
        type: "earthquake",
        title: "M5.1 Intermediate Seismic Event",
        location: "Hindukush Mountain Range, Afghanistan/Pakistan Border",
        lat: 36.5,
        lng: 71.2,
        severity: "Advisory",
        magnitude: "5.1 Mb",
        depth: "190 km",
        time: "2 hrs ago",
        status: "No Tsunami Risk",
        advisory: "Deep focus tremor felt across Kabul, Peshawar, and Islamabad. No major structural collapse reported."
    },
    {
        id: "haz_6",
        type: "tsunami",
        title: "Regional Tsunami Advisory",
        location: "Kermadec Trench, South Pacific",
        lat: -29.5,
        lng: -177.3,
        severity: "Advisory",
        magnitude: "Wave Amp 0.4m",
        depth: "Sea Surface",
        time: "3 hrs ago",
        status: "DART Buoy 55012 Alert",
        advisory: "Unusual rip currents and strong beach surges possible for northern coastal bays."
    }
];
