/*global document, window, FormData, fetch */
"use strict";

const menu = document.querySelector("#nav");
const burger = document.querySelector("#burger");
const services = document.querySelector(".drop");
const toggle = document.querySelector("#toggle");
const submenu = document.querySelector("#sub");
const desktop = window.matchMedia("(min-width: 1050px)");
const form = document.querySelector("form");
const video = document.querySelector("video");
const motion = document.querySelector("#motion");

function showServices(open) {
    submenu.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
}

function showMenu(open) {
    menu.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", String(open));
    showServices(false);
}

burger.addEventListener("click", function () {
    showMenu(!menu.classList.contains("open"));
});

toggle.addEventListener("click", function () {
    showServices(submenu.hidden);
});

services.addEventListener("pointerenter", function (event) {
    if (desktop.matches && event.pointerType === "mouse") {
        showServices(true);
    }
});

services.addEventListener("pointerleave", function () {
    if (desktop.matches && !services.contains(document.activeElement)) {
        showServices(false);
    }
});

desktop.addEventListener("change", function () {
    showMenu(false);
});

function closeOutside(event) {
    if (!services.contains(event.target)) {
        showServices(false);
    }
    if (!menu.contains(event.target) && !burger.contains(event.target)) {
        showMenu(false);
    }
}

document.addEventListener("focusin", closeOutside);
document.addEventListener("click", function (event) {
    closeOutside(event);
    const link = event.target.closest("a");
    if (link) {
        showMenu(false);
        if (link.dataset.service) {
            form.elements.service.value = link.dataset.service;
        }
    }
});

document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
        if (!submenu.hidden) {
            showServices(false);
            toggle.focus();
        } else if (menu.classList.contains("open")) {
            showMenu(false);
            burger.focus();
        }
    }
});

// Переключение фотографий и отзывов по кругу.
function slider(section, selector, render) {
    const root = document.querySelector(section);
    const items = root.querySelectorAll(selector);
    let current = 0;

    function move(step) {
        current = (current + step + items.length) % items.length;
        items.forEach(function (item, index) {
            render(item, index === current, current);
        });
    }

    root.querySelector(".next").addEventListener("click", function () {
        move(1);
    });
    root.querySelector(".prev").addEventListener("click", function () {
        move(-1);
    });
}

slider("header", ".scenes img", function (item, active, current) {
    item.classList.toggle("active", active);
    if (active) {
        document.querySelector("#slide").textContent = "0" + (current + 1);
        const progress = document.querySelector(".counter i");
        progress.style.transform = "translateX(" + current * 100 + "%)";
    }
});

slider("#reviews", "blockquote", function (item, active) {
    item.hidden = !active;
});

function updateMotion() {
    let label = "Приостановить фон";
    if (video.paused) {
        label = "Включить фон";
    }
    motion.title = label;
    motion.setAttribute("aria-label", label);
    motion.classList.toggle("paused", video.paused);
}

video.addEventListener("play", updateMotion);
video.addEventListener("pause", updateMotion);
if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    video.autoplay = false;
    video.pause();
}
updateMotion();
motion.addEventListener("click", function () {
    if (video.paused) {
        video.play().catch(updateMotion);
    } else {
        video.pause();
    }
});

const tracks = document.querySelectorAll("audio");
tracks.forEach(function (track) {
    track.addEventListener("play", function () {
        tracks.forEach(function (other) {
            if (other !== track) {
                other.pause();
            }
        });
    });
});

// При ошибке сохраняем введённые данные для повторной отправки.
form.addEventListener("submit", async function (event) {
    event.preventDefault();
    const button = form.querySelector("button");
    const status = form.querySelector("[role=status]");
    button.disabled = true;
    status.textContent = "Отправляем заявку…";
    try {
        const response = await fetch(form.action, {
            body: new FormData(form),
            headers: {Accept: "application/json"},
            method: "POST",
            signal: window.AbortSignal.timeout(20000)
        });
        const result = await response.json();
        if (response.ok && Number(result.code) === 200) {
            form.reset();
            status.textContent = "Заявка отправлена. Ответим по почте.";
        } else {
            status.textContent = "Заявка отклонена. Проверьте данные.";
        }
    } catch {
        status.textContent = "Ошибка связи. Попробуйте ещё раз.";
    } finally {
        button.disabled = false;
    }
});
