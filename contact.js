// contact.js - Iliyoboreshwa

document.addEventListener('DOMContentLoaded', function() {
    const contactForm = document.getElementById('contactForm');
    const formStatus = document.getElementById('form-status');
    
    // Angalia kama kuna bidhaa iliyochaguliwa
    const bidhaaId = localStorage.getItem('bidhaaInayoulizwa');
    
    if (bidhaaId && document.getElementById('ujumbe')) {
        const ujumbeField = document.getElementById('ujumbe');
        ujumbeField.value = `Nina hamu ya kununua bidhaa namba ${bidhaaId}. Tafadhali nijulishe kama ipo.`;
    }
    
    if (contactForm) {
        contactForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const formData = {
                jina: document.getElementById('jina').value,
                simu: document.getElementById('simu').value,
                barua: document.getElementById('barua').value,
                bidhaa: document.getElementById('bidhaa').value,
                ujumbe: document.getElementById('ujumbe').value
            };
            
            // Tuma kwa server
            formStatus.textContent = 'Inatuma...';
            formStatus.className = 'form-status';
            
            try {
                const response = await fetch('/api/maagizo', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(formData)
                });
                
                const result = await response.json();
                
                if (response.ok) {
                    formStatus.textContent = result.message;
                    formStatus.className = 'form-status success';
                    contactForm.reset();
                    localStorage.removeItem('bidhaaInayoulizwa');
                } else {
                    formStatus.textContent = 'Kumekuwa na tatizo. Tafadhali jaribu tena.';
                    formStatus.className = 'form-status error';
                }
            } catch (error) {
                formStatus.textContent = 'Kumekuwa na tatizo la mtandao.';
                formStatus.className = 'form-status error';
            }
        });
    }
});