"use strict";

const profilePhoto = document.getElementById("profilePhoto");
const profileFallback = document.getElementById("profileFallback");

function updateProfilePhoto() {
    const hasPhoto = profilePhoto.complete && profilePhoto.naturalWidth > 0;
    profilePhoto.hidden = !hasPhoto;
    profileFallback.hidden = hasPhoto;
}

profilePhoto.addEventListener("load", updateProfilePhoto);
profilePhoto.addEventListener("error", updateProfilePhoto);
updateProfilePhoto();
