import axios from 'axios';

export const fetchGeocodeData = async (geocodeUrl) => {
  const response = await axios.get(geocodeUrl);
  return response.data;
};
