// ADD NEW PLACES HERE: a name and its [latitude, longitude].
// `side` and `drop` (px) only nudge a label that would touch its neighbour.
// `look` is where the globe turns for a region, and how far it zooms in.
export const REGIONS = [
  {
    id: 'india',
    name: 'India',
    unit: 'states and union territories',
    look: { lat: 21.5, lon: 79.5, zoom: 4.1 },
    label: [21, 86], // where "India" is written on the whole globe
    places: [
      { name: 'Kashmir', at: [34.08, 74.8] },
      { name: 'Himachal Pradesh', at: [31.9, 77.3] },
      { name: 'Punjab', at: [31.1, 75.4], side: 'left' },
      { name: 'Chandigarh', at: [30.73, 76.78], side: 'left', drop: 11 },
      { name: 'Uttarakhand', at: [30.1, 79.2] },
      { name: 'Haryana', at: [29.3, 76.3], side: 'left', drop: 11 },
      { name: 'Delhi', at: [28.61, 77.21] },
      { name: 'Uttar Pradesh', at: [26.85, 80.9] },
      { name: 'Rajasthan', at: [26.6, 73.8], side: 'left' },
      { name: 'Maharashtra', at: [19.3, 75.9], side: 'left' },
      { name: 'Telangana', at: [17.8, 79.0] },
      { name: 'Andhra Pradesh', at: [15.5, 79.5] },
      { name: 'Goa', at: [15.4, 74.0], side: 'left' },
      { name: 'Karnataka', at: [13.4, 76.7], side: 'left' },
      { name: 'Puducherry', at: [11.94, 79.83], drop: -3 },
      { name: 'Tamil Nadu', at: [10.8, 78.5], drop: 5 },
      { name: 'Kerala', at: [10.2, 76.5], side: 'left' },
    ],
  },
  {
    id: 'africa',
    name: 'Africa & the Gulf',
    unit: 'countries',
    look: { lat: -7, lon: 38, zoom: 1.7 },
    places: [
      { name: 'Qatar', at: [25.3, 51.2], side: 'left' },
      { name: 'UAE', at: [24.0, 54.3], drop: -3 },
      { name: 'Oman', at: [21.0, 57.0] },
      { name: 'Ethiopia', at: [9.0, 39.6] },
      { name: 'Kenya', at: [0.2, 37.9] },
      { name: 'Seychelles', at: [-4.7, 55.5] },
      { name: 'Mauritius', at: [-20.3, 57.6] },
      { name: 'Mozambique', at: [-17.5, 35.5] },
      { name: 'Lesotho', at: [-29.6, 28.3] },
      { name: 'South Africa', at: [-30.5, 23.5], side: 'left' },
    ],
  },
  {
    id: 'asia',
    name: 'Sri Lanka & Southeast Asia',
    unit: 'countries',
    look: { lat: 1, lon: 97, zoom: 2.3 },
    places: [
      { name: 'Sri Lanka', at: [7.7, 80.7], side: 'left' },
      { name: 'Malaysia', at: [3.9, 102.0], side: 'left' },
      { name: 'Singapore', at: [1.35, 103.82] },
      { name: 'Indonesia', at: [-7.3, 110.0] },
    ],
  },
]

/** How the globe first faces: Africa to Indonesia in one look. */
export const HOME = { lat: 6, lon: 68, zoom: 1 }
