document.addEventListener("DOMContentLoaded", () => {

    // === УТИЛИТЫ ДЛЯ БЛОКИРОВКИ СКРОЛЛА ===
    function lockBodyScroll() {
        const scrollY = window.scrollY;
        document.body.style.position = 'fixed';
        document.body.style.top = `-${scrollY}px`;
        document.body.style.left = '0';
        document.body.style.right = '0';
        document.body.dataset.scrollY = scrollY;
    }

    function unlockBodyScroll() {
        const scrollY = parseInt(document.body.dataset.scrollY || '0', 10);
        document.body.style.position = '';
        document.body.style.top = '';
        document.body.style.left = '';
        document.body.style.right = '';
        window.scrollTo(0, scrollY);
        delete document.body.dataset.scrollY;
    }

    // === CHILDHOOD ===
    const bannerText = document.querySelector(".banner-fon-text");
    const container = document.querySelector(".childhood");
    const bdc = document.querySelector(".bdc-banner");
    const circle = document.querySelector(".banner-circle-2");
    const desc = document.querySelector(".ch-desc");

    const texts = [
        document.querySelector(".scroll-text-top"),
        document.querySelector(".scroll-text-top-2"),
        document.querySelector(".scroll-text-bottom"),
        document.querySelector(".scroll-text-bottom-2")
    ];

    texts.forEach(t => t && (t.style.opacity = 0));
    if (desc) desc.style.opacity = 0;

    let triggered = false;
    let animating = false;
    let textIndex = 0;
    let scrollAccumulator = 0;
    const scrollThreshold = 60;

    function resizeBannerText() {
        if (!bannerText || !container) return;
        bannerText.style.transform = "translate(-50%, -50%) scale(1)";
        const scaleX = container.clientWidth / bannerText.scrollWidth;
        const scaleY = container.clientHeight / bannerText.scrollHeight;
        bannerText.style.transform = `translate(-50%, -50%) scale(${scaleX}, ${scaleY})`;
    }

    resizeBannerText();
    window.addEventListener("resize", resizeBannerText);

    function handleScrollEffects() {
        if (!container || !circle || !bdc) return;
        const rect = container.getBoundingClientRect();
        const windowHeight = window.innerHeight;
        const visibleHeight = Math.min(rect.bottom, windowHeight) - Math.max(rect.top, 0);
        const progress = Math.max(Math.min(visibleHeight / rect.height, 1), 0);
        circle.style.transform = `translate(-50%, 50%) rotate(${progress * 360}deg)`;
        bdc.style.filter = `blur(${10 * (1 - progress)}px)`;
    }

    window.addEventListener("scroll", handleScrollEffects);
    window.addEventListener("resize", handleScrollEffects);

    function handleScrollTrigger() {
        if (!container || triggered || animating) return;
        const rect = container.getBoundingClientRect();
        if (rect.bottom <= window.innerHeight + 1) {
            animating = true;
            window.scrollTo({ top: window.scrollY + rect.top, behavior: "smooth" });

            setTimeout(() => {
                triggered = true;
                lockBodyScroll();

                const onWheel = (e) => {
                    e.preventDefault();
                    const delta = e.deltaY;
                    scrollAccumulator += Math.abs(delta);

                    if (scrollAccumulator >= scrollThreshold) {
                        scrollAccumulator = 0;
                        if (delta > 0) {
                            if (textIndex < texts.length) {
                                texts[textIndex].style.opacity = 1;
                                textIndex++;
                            } else if (desc && desc.style.opacity == 0) {
                                desc.style.opacity = 1;
                            }
                        } else if (delta < 0) {
                            if (textIndex > 0) {
                                textIndex--;
                                texts[textIndex].style.opacity = 0;
                            } else if (desc && desc.style.opacity == 1) {
                                desc.style.opacity = 0;
                            }
                        }

                        if (textIndex >= texts.length && desc && desc.style.opacity == 1 && delta > 0) {
                            unlockBodyScroll();
                            window.removeEventListener("wheel", onWheel);
                        }
                    }
                };

                window.addEventListener("wheel", onWheel, { passive: false });
            }, 500);
        }
    }

    window.addEventListener("scroll", handleScrollTrigger);
    window.addEventListener("resize", handleScrollTrigger);

    // 3D эффект
    if (bdc) {
        bdc.addEventListener("mousemove", (e) => {
            const rect = bdc.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = ((y - centerY) / centerY) * -10;
            const rotateY = ((x - centerX) / centerX) * 10;
            bdc.style.transform = `perspective(600px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.05)`;
            bdc.style.boxShadow = `${-rotateY}px ${rotateX}px 30px rgba(0,0,0,0.3)`;
        });

        bdc.addEventListener("mouseleave", () => {
            bdc.style.transform = "perspective(600px) rotateX(0deg) rotateY(0deg) scale(1)";
            bdc.style.boxShadow = "none";
        });
    }


    // === DIGITAL ===
    const digital = document.querySelector(".digital");
    if (digital) {
        const baseImg = digital.querySelector(".dig-fon");
        const titles = Array.from(digital.querySelectorAll(".dg-title, .dg-title-2, .dg-title-3"));
        const tracks = Array.from(digital.querySelectorAll(".dg-track"));
        const dDesc = digital.querySelector(".dg-desc");

        const maxClones = 12, clones = [], shiftPx = 100, baseZ = 10;
        let digitalLocked = false, cloneIndex = 0;
        let scrollAcc = 0, lastWheelTime = 0;
        const scrollThreshold = 30;
        let step = 0;
        let trackIndex = 0;

        function resetVisibility() {
            titles.slice(1).forEach(t => t.style.opacity = 0);
            tracks.forEach(t => t.style.opacity = 0);
            dDesc.style.opacity = 0;
        }

        function showNextTitle() {
            const t = titles[step + 1];
            if (!t) return;
            t.style.opacity = 1;
            step++;
        }

        function hidePrevTitle() {
            const t = titles[step];
            if (!t) return;
            t.style.opacity = 0;
            step--;
        }

        function showNextTrack() {
            if (trackIndex >= tracks.length) return false;
            tracks[trackIndex].style.opacity = 1;
            trackIndex++;
            return true;
        }

        function hidePrevTrack() {
            if (trackIndex <= 0) return false;
            trackIndex--;
            tracks[trackIndex].style.opacity = 0;
            return true;
        }

        function showDesc() {
            dDesc.style.opacity = 1;
            step++;
        }

        function hideDesc() {
            dDesc.style.opacity = 0;
            step--;
        }

        function startCloning() {
            cloneIndex = 0;
            const interval = setInterval(() => {
                if (cloneIndex >= maxClones) {
                    clearInterval(interval);
                    unlockBodyScroll();
                    return;
                }
                const clone = baseImg.cloneNode(true);
                const rightVal = parseFloat(getComputedStyle(baseImg).right) || 0;
                clone.style.position = 'absolute';
                clone.style.right = `${rightVal + cloneIndex * shiftPx}px`;
                clone.style.bottom = baseImg.style.bottom || '0';
                clone.style.zIndex = baseZ - cloneIndex;
                digital.appendChild(clone);
                clones.push(clone);
                cloneIndex++;
            }, 230);
        }

        function handleWheelD(e) {
            e.preventDefault();
            if (!digitalLocked) return;

            const now = Date.now();
            if (now - lastWheelTime < 50) return;
            lastWheelTime = now;

            scrollAcc += Math.abs(e.deltaY);
            if (scrollAcc < scrollThreshold) return;
            scrollAcc = 0;

            if (e.deltaY > 0) {
                if (step === 0) {
                    titles[1].style.opacity = 1;
                    step++;
                } else if (step === 1) {
                    titles[2].style.opacity = 1;
                    step++;
                } else if (step === 2) {
                    titles.forEach(t => t.style.opacity = 0);
                    step++;
                } else if (step === 3) {
                    if (!showNextTrack()) step++;
                } else if (step === 4) {
                    tracks.forEach(t => t.style.opacity = 0);
                    showDesc();
                } else if (step === 5) {
                    hideDesc();
                    startCloning();
                    window.removeEventListener("wheel", handleWheelD);
                }
            } else {
                if (step === 1) {
                    titles[1].style.opacity = 0;
                    step--;
                } else if (step === 2) {
                    titles[2].style.opacity = 0;
                    step--;
                } else if (step === 3) {
                    titles[1].style.opacity = 1;
                    titles[2].style.opacity = 1;
                    step--;
                } else if (step === 4) {
                    if (!hidePrevTrack()) step--;
                } else if (step === 5) {
                    hideDesc();
                    step--;
                }
            }
        }

        function checkDigitalTrigger() {
            if (digitalLocked) return;
            const rect = digital.getBoundingClientRect();
            if (rect.bottom <= window.innerHeight + 1) {
                digitalLocked = true;
                lockBodyScroll();
                resetVisibility();
                step = 0;
                trackIndex = 0;
                window.addEventListener("wheel", handleWheelD, { passive: false });
            }
        }

        checkDigitalTrigger();
        window.addEventListener("scroll", checkDigitalTrigger);
        window.addEventListener("resize", checkDigitalTrigger);
    }

});