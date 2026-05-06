document.addEventListener('DOMContentLoaded', () => {
    const headers = document.querySelectorAll('.header, #header');
    let lastScrollY = window.scrollY;
    
    // Change header background and visibility on scroll
    const handleScroll = () => {
        const currentScrollY = window.scrollY;
        
        // Hide on scroll down, show on scroll up
        if (currentScrollY > lastScrollY && currentScrollY > 150) {
            // Scrolling down
            headers.forEach(h => h.style.transform = 'translateY(-100%)');
        } else {
            // Scrolling up
            headers.forEach(h => h.style.transform = 'translateY(0)');
        }

        // Add background color when scrolled
        if (currentScrollY > 50) {
            headers.forEach(h => h.classList.add('scrolled'));
        } else {
            headers.forEach(h => h.classList.remove('scrolled'));
        }
        
        lastScrollY = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); // Check on load

    // Background Isometric Animation
    const initBackgroundAnimation = () => {
        const containers = document.querySelectorAll('.background-fx-canvas');
        
        containers.forEach(container => {
            const canvas = document.createElement('canvas');
            canvas.style.width = '100%';
            canvas.style.height = '100%';
            canvas.style.display = 'block';
            container.appendChild(canvas);
            
            const ctx = canvas.getContext('2d');
            let width, height;
            let animationId;
            let isPaused = false;

            const resize = () => {
                width = canvas.width = container.offsetWidth;
                height = canvas.height = container.offsetHeight;
            };

            window.addEventListener('resize', resize);
            resize();

            // Animation properties
            const lines = [];
            const lineCount = 20;
            const speed = 0.5;

            for (let i = 0; i < lineCount; i++) {
                lines.push({
                    x: Math.random() * width,
                    y: Math.random() * height,
                    length: Math.random() * 200 + 100,
                    angle: Math.PI / 4, // 45 degrees
                    opacity: Math.random() * 0.5 + 0.1
                });
            }

            const draw = () => {
                if (isPaused) return;

                ctx.clearRect(0, 0, width, height);
                ctx.strokeStyle = 'rgba(0, 168, 143, 0.3)'; // Cyan/Teal color
                ctx.lineWidth = 1;

                lines.forEach(line => {
                    ctx.beginPath();
                    ctx.globalAlpha = line.opacity;
                    ctx.moveTo(line.x, line.y);
                    ctx.lineTo(line.x + line.length * Math.cos(line.angle), line.y + line.length * Math.sin(line.angle));
                    ctx.stroke();

                    // Move lines
                    line.x += speed;
                    line.y += speed;

                    // Reset lines if they go out of bounds
                    if (line.x > width || line.y > height) {
                        if (Math.random() > 0.5) {
                            line.x = -line.length;
                            line.y = Math.random() * height;
                        } else {
                            line.x = Math.random() * width;
                            line.y = -line.length;
                        }
                    }
                });

                animationId = requestAnimationFrame(draw);
            };

            draw();

            // Pause button logic
            const section = container.closest('section');
            if (section) {
                const pauseButtons = section.querySelectorAll('.background-pause-button');
                pauseButtons.forEach(btn => {
                    btn.addEventListener('click', (e) => {
                        e.preventDefault();
                        isPaused = !isPaused;
                        
                        if (isPaused) {
                            section.classList.add('is-paused');
                        } else {
                            section.classList.remove('is-paused');
                            draw(); // Resume drawing
                        }
                    });
                });
            }
        });
    };

    initBackgroundAnimation();
});
