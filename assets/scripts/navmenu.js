const hamburgerButton = document.getElementById("hamburger-toggle");
const headerBottomDiv = document.getElementById("header-bottom");

/* 870px is the empirically measured breakpoint (with some added wiggle-room) 
below which the header starts to look weird. */
const windowWidth = window.matchMedia("(min-width: 870px)");

/* 
    navMenuHandler is not an isolated function. It's called by other handler functions 
    as well to keep keep aria states and class toggling across all closing and opening
    actions unified. Be careful with it. 
*/
function navMenuHandler() {
    const isOpen = headerBottomDiv.classList.toggle("nav-open");
    if (isOpen) {
        document.addEventListener("click", outsideClickHandler);
        document.addEventListener("keydown", escapeKeyHandler);
    } else {
        document.removeEventListener("click", outsideClickHandler);
        document.removeEventListener("keydown", escapeKeyHandler);
    }
    hamburgerButton.setAttribute("aria-expanded", `${isOpen}`);
}

function outsideClickHandler(event) {
    /* Both checks are necessary to avoid legitimate button or nav menu clicks falsely closing the menu */
    if (!headerBottomDiv.contains(event.target) && !hamburgerButton.contains(event.target)) {
        navMenuHandler()
    }
}

function escapeKeyHandler(event) {
    if (event.key === "Escape") {
        navMenuHandler()
        hamburgerButton.focus();
    }
}

function windowResizeHandler() {
    if (windowWidth.matches && headerBottomDiv.classList.contains("nav-open")) {
        navMenuHandler()
    }
}

hamburgerButton.addEventListener("click", navMenuHandler);
windowWidth.addEventListener("change", windowResizeHandler);