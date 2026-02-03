import { Map } from './UI/Map.js';
import L from 'leaflet';
// Fix for missing marker icons when using Webpack
delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

class LoadedPlace {
  constructor(coordinates, address) {
    new Map(coordinates);
    const headerTitleEl = document.querySelector('header h1');
    headerTitleEl.textContent = address;
  }
}

const url = new URL(location.href);
const queryParams = url.searchParams;

// const coords = { lat: +queryParams.get('lat'), lng: parseFloat(queryParams.get('lng')) }; // the + is for the conversion 'from' the string
// const address = queryParams.get('address');
//

const locId = queryParams.get('location');
fetch('http://localhost:3000/location/' + locId)
  .then((response) => {
    if (response.status === 404) {
      throw Error('could not find location');
    }
    return response.json();
  })
  .then((data) => {
    console.log(data);

    new LoadedPlace(data.coordinates, data.address);
  })
  .catch((err) => {
    alert(err.message);
  });
