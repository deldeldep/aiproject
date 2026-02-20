import axios from "axios";


const API_KEY = import.meta.env.VITE_OTM_API_KEY;

export const getTravelSpots = async () => {
  try {
    const res = await axios.get(
      "https://api.geoapify.com/v2/places",
      {
        params: {
          categories: "tourism.attraction",
          filter: "circle:126.9780,37.5665,5000",
          limit: 10,
          apiKey: API_KEY,
        },
      }
    );

    return res.data.features;

  } catch (err) {
    console.log(err);
    return [];
  }
};
