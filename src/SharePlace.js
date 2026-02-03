import { Modal } from './UI/Modal.js';
import { Map } from './UI/Map.js';
import L from 'leaflet';
import { getCoordsFromAddress, getAddressFromCoords } from './Utility/location.js';

// Fix for missing marker icons when using Webpack
delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

class PlaceFinder {
  constructor() {
    const addressForm = document.querySelector('form');
    const locateUserBtn = document.getElementById('locate-btn');
    this.shareBtn = document.getElementById('share-btn');

    locateUserBtn.addEventListener('click', this.locateUserHandler.bind(this));
    this.shareBtn.addEventListener('click', this.sharePlaceHandler);
    addressForm.addEventListener('submit', this.findAddressHandler.bind(this));
  }

  sharePlaceHandler() {
    const shareLinkInputElement = document.getElementById('share-link');
    if (!navigator.clipboard) {
      shareLinkInputElement.select();
      return;
    }

    navigator.clipboard
      .writeText(shareLinkInputElement.value)
      .then(() => {
        alert('copied into clipboard!');
      })
      .catch((err) => {
        console.log(err);
        shareLinkInputElement.select();
      });
  }

  selectPlace(coordinates, address) {
    if (this.map) {
      this.map.update(coordinates); // Use the new update method
    } else {
      this.map = new Map(coordinates);
    }

    fetch('http://localhost:3000/add-location', {
      //
      method: 'POST',
      body: JSON.stringify({
        address: address,
        lat: coordinates.lat,
        lng: coordinates.lng,
      }),
      headers: {
        'Content-Type': 'application/json',
      },
    })
      .then((response) => {
        return response.json();
      })
      .then((data) => {
        console.log(data);
        const locationId = data.locId;
        this.shareBtn.disabled = false;
        const shareLinkInputElement = document.getElementById('share-link');

        // shareLinkInputElement.value = `${location.origin}/my-place?address=${encodeURIComponent(address)}&lat=${coordinates.lat}&lng=${coordinates.lng}`;

        shareLinkInputElement.value = `${location.origin}/my-place?location=${locationId}`;
      });
  }

  async locateUserHandler() {
    if (!navigator.geolocation) {
      alert('Location feature is not available in your browser — please use a more modern browser or manually enter an address');
      return;
    }

    const modal = new Modal('loading-modal-content', 'Loading location — please wait!');
    modal.show();

    navigator.geolocation.getCurrentPosition(
      async (successResult) => {
        // console.log(successResult);

        const coordinates = {
          lat: successResult.coords.latitude,
          lng: successResult.coords.longitude,
        };

        console.log(coordinates);

        const address = await getAddressFromCoords(coordinates);

        modal.hide();
        this.selectPlace(coordinates, address);
      },
      (error) => {
        modal.hide();
        alert('Could not locate you unfortunately... Please enter an address manually!');
      },
    );
  }

  async findAddressHandler(event) {
    event.preventDefault();
    const address = event.target.querySelector('input').value;
    if (!address || address.trim().length === 0) {
      alert('Invalid address entered — please try again!');
      return;
    }

    const modal = new Modal('loading-modal-content', 'Loading location — please wait!');
    modal.show();

    try {
      const dataBundle = await getCoordsFromAddress(address);

      // to extract the specific pieces:
      const coordinates = {
        lat: +dataBundle.lat,
        lng: +dataBundle.lon,
      };

      modal.hide();

      // To replaces the user's typed text with the official name from the API
      event.target.querySelector('input').value = dataBundle.display_name;

      this.selectPlace(coordinates, address);
    } catch (err) {
      modal.hide();
      alert(err.message);
    }
  }
}

const placeFinder = new PlaceFinder();
