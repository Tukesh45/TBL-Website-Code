document.addEventListener('DOMContentLoaded', function() {
    // 1. Fix Testimonial Carousel
    const carousels = document.querySelectorAll('.user-items-list-carousel');
    carousels.forEach(carousel => {
        const slidesContainer = carousel.querySelector('.user-items-list-carousel__slides');
        const slides = carousel.querySelectorAll('.user-items-list-carousel__slide');
        const nextBtn = carousel.querySelector('.user-items-list-carousel__arrow-button--right');
        const prevBtn = carousel.querySelector('.user-items-list-carousel__arrow-button--left');
        
        if (slidesContainer && slides.length > 0) {
            let currentIndex = 0;
            const itemsPerPage = window.innerWidth > 768 ? 3 : 1;
            const totalPages = Math.ceil(slides.length / itemsPerPage);

            const updateCarousel = () => {
                const offset = -(currentIndex * (100 / itemsPerPage));
                slidesContainer.style.transform = `translateX(${offset}%)`;
            };

            if (nextBtn) {
                nextBtn.addEventListener('click', () => {
                    currentIndex = (currentIndex + 1) % slides.length;
                    if (currentIndex > slides.length - itemsPerPage) currentIndex = 0;
                    updateCarousel();
                });
            }

            if (prevBtn) {
                prevBtn.addEventListener('click', () => {
                    currentIndex = (currentIndex - 1 + slides.length) % slides.length;
                    if (currentIndex < 0) currentIndex = slides.length - itemsPerPage;
                    updateCarousel();
                });
            }
            
            // Initial state
            slides.forEach(s => s.style.opacity = '1');
        }
    });

    // 2. Fix Contact Form
    const formWrappers = document.querySelectorAll('.form-wrapper');
    formWrappers.forEach(wrapper => {
        if (wrapper.children.length === 0) {
            wrapper.innerHTML = `
                <form class="local-contact-form" action="#" method="POST">
                    <div class="field-list">
                        <div class="form-item">
                            <label>First Name *</label>
                            <input type="text" name="fname" required placeholder="Enter first name">
                        </div>
                        <div class="form-item">
                            <label>Last Name *</label>
                            <input type="text" name="lname" required placeholder="Enter last name">
                        </div>
                        <div class="form-item">
                            <label>Phone No *</label>
                            <input type="tel" name="phone" required placeholder="Enter phone number">
                        </div>
                        <div class="form-item">
                            <label>Email *</label>
                            <input type="email" name="email" required placeholder="Enter email address">
                        </div>
                        <div class="form-item full-width">
                            <label>Message *</label>
                            <textarea name="message" rows="6" required placeholder="Write your message here..."></textarea>
                        </div>
                    </div>
                    <button type="submit">SEND</button>
                </form>
            `;
        }
    });
});
