/**
 * مياه جَبأ - الموقع الرئيسي
 * كلمة المرور: jiba2024
 */

const ADMIN_PASSWORD = 'jiba2024';

// البيانات الأساسية
let siteData = {
    hero: { title: 'مياه جَبأ', tagline: 'نقاء يروي الحياة... وتوازن تثق به', subtitle: 'ماء نقي بمعايير دقيقة...' },
    features: { subtitle: 'ليست مجرد ماء، بل تركيبة صحية متكاملة', slides: [] },
    properties: { enabled: true, slides: [] },
    contact: { whatsapp: '778472929', phone1: '778472929', phone2: '733961976' },
    ads: { text: '✨ خصم خاص على طلبات الجملة - تواصل معنا الآن! ✨', enabled: true, bgColor: 'linear-gradient(90deg, #FF6B6B, #FF8E72, #FFB347)', speed: 15 },
    slideshow: { hero: { interval: 5000 }, features: { interval: 4000 }, properties: { interval: 5000 } },
    imageSettings: { hero: { show: true }, about: { show: true, overlayText: false }, contact: { show: true, overlayText: false } }
};

// متغيرات الشرائح
let heroSlide = 0, heroInterval, featureSlide = 0, featureInterval, propSlide = 0, propInterval;
let aboutSlide = 0, aboutInterval, contactSlide = 0, contactInterval;
let pendingFile = null, pendingSection = null;

// ========== التهيئة ==========
document.addEventListener('DOMContentLoaded', async () => {
    console.log('🚀 جاري التهيئة...');
    await loadAllData();
    applySiteData();
    setupEventListeners();
    startAutoSlides();
    ensureMarqueeAnimation();
    setupImageLabelModal();
});

// تحميل جميع البيانات
async function loadAllData() {
    try {
        const cloudData = await db.getSiteData();
        if (cloudData) siteData = { ...siteData, ...cloudData };
        
        const features = await db.getFeatures();
        if (features.length > 0) {
            siteData.features.slides = features.map(f => ({ title: f.title, description: f.description }));
        } else {
            siteData.features.slides = [
                { title: 'خفيفة على الكلى', description: 'مياه نقية خفيفة لا تثقل على أجهزة الجسم' },
                { title: 'داعمة لصحة القلب', description: 'توازن معدني يدعم الجهاز الدوري' },
                { title: 'مفيدة للعظام والأسنان', description: 'غنية بالكالسيوم والمعادن الأساسية' },
                { title: 'مناسبة لجميع الأعمار', description: 'آمنة وصحية للعائلة بأكملها' }
            ];
        }
        
        const properties = await db.getProperties();
        if (properties.length > 0) {
            siteData.properties.slides = properties.map(p => ({
                title: p.category,
                items: typeof p.items === 'string' ? JSON.parse(p.items) : p.items
            }));
        } else {
            siteData.properties.slides = [
                { title: 'صفات الماء', items: [{ name: 'العكارة', value: '0 (ماء صافٍ تمامًا)' }, { name: 'اللون', value: '0' }, { name: 'الرائحة', value: 'عديم الرائحة' }, { name: 'الطعم', value: 'طبيعي وعذب' }, { name: 'TDS', value: '120 mg/l' }] },
                { title: 'التوازن المعدني', items: [{ name: 'الكالسيوم', value: '11 mg/l' }, { name: 'المغنيسيوم', value: '6.5 mg/l' }, { name: 'البوتاسيوم', value: '0.9 mg/l' }, { name: 'الصوديوم', value: '6 mg/l' }, { name: 'الفلوريد', value: '0.8 mg/l' }] },
                { title: 'الأمان والجودة', items: [{ name: 'pH', value: '7.2' }, { name: 'العسر الكلي', value: '50 mg/l' }, { name: 'النترات', value: 'منخفضة' }, { name: 'التوصيلية', value: '185 µS/cm' }] }
            ];
        }
        
        console.log('✅ تم تحميل جميع البيانات');
    } catch (e) { console.error(e); }
}

async function saveSiteDataToCloud() { await db.saveSiteData(siteData); }

function applySiteData() {
    document.getElementById('heroTitle').textContent = siteData.hero.title;
    document.getElementById('heroTagline').textContent = siteData.hero.tagline;
    document.getElementById('heroSubtitle').textContent = siteData.hero.subtitle;
    document.getElementById('featuresSubtitle').textContent = siteData.features.subtitle;
    document.getElementById('phone1Display').textContent = '+967 ' + siteData.contact.phone1;
    document.getElementById('phone2Display').textContent = '+967 ' + siteData.contact.phone2;
    document.getElementById('whatsappDisplay').textContent = '+967 ' + siteData.contact.whatsapp;
    initAdBanner();
    initHeroSlideshow();
    generateFeaturesSlides();
    generatePropertiesSlides();
    initAboutSlideshow();
    initContactSlideshow();
    updatePhoneLinks();
}

function setupEventListeners() {
    window.addEventListener('scroll', () => document.querySelector('.navbar')?.classList.toggle('scrolled', window.scrollY > 50));
    document.querySelector('.menu-toggle')?.addEventListener('click', () => document.querySelector('.nav-links')?.classList.toggle('active'));
    document.getElementById('adminModal')?.addEventListener('click', (e) => { if (e.target === document.getElementById('adminModal')) closeAdminPanel(); });
}

function startAutoSlides() {
    if (featureInterval) clearInterval(featureInterval);
    if (propInterval) clearInterval(propInterval);
    if (siteData.features.slides?.length) featureInterval = setInterval(() => nextFeatureSlide(), siteData.slideshow.features?.interval || 4000);
    if (siteData.properties.slides?.length) propInterval = setInterval(() => nextPropSlide(), siteData.slideshow.properties?.interval || 5000);
}

// ========== الهيرو ==========
async function initHeroSlideshow() {
    const container = document.getElementById('heroSlideshow');
    if (!container) return;
    container.innerHTML = '';
    const images = await db.getImages('hero');
    const defaultImages = ['https://placehold.co/1920x1080/0066B3/white?text=%D9%85%D9%8A%D8%A7%D9%87+%D8%AC%D8%A8%D8%A3', 'https://placehold.co/1920x1080/00A3E0/white?text=%D9%86%D9%82%D8%A7%D8%A1'];
    const srcs = images.length ? images.map(i => i.url) : defaultImages;
    srcs.forEach((src, i) => {
        let slide = document.createElement('div');
        slide.className = 'slide' + (i === 0 ? ' active' : '');
        slide.style.backgroundImage = `url('${src}')`;
        slide.style.backgroundSize = 'cover';
        slide.style.backgroundPosition = 'center';
        container.appendChild(slide);
    });
    generateHeroIndicators();
    if (heroInterval) clearInterval(heroInterval);
    heroInterval = setInterval(nextHeroSlide, siteData.slideshow.hero?.interval || 5000);
}

function generateHeroIndicators() {
    const slides = document.querySelectorAll('.hero-slideshow .slide');
    const indicators = document.getElementById('slideIndicators');
    if (indicators && slides.length) {
        indicators.innerHTML = '';
        slides.forEach((_, i) => {
            let ind = document.createElement('div');
            ind.className = 'slide-indicator' + (i === 0 ? ' active' : '');
            ind.onclick = () => goToHeroSlide(i);
            indicators.appendChild(ind);
        });
    }
}

function nextHeroSlide() {
    const slides = document.querySelectorAll('.hero-slideshow .slide');
    if (slides.length) {
        slides[heroSlide].classList.remove('active');
        heroSlide = (heroSlide + 1) % slides.length;
        slides[heroSlide].classList.add('active');
        document.querySelectorAll('.slide-indicator').forEach((ind, i) => ind.classList.toggle('active', i === heroSlide));
    }
}
function goToHeroSlide(i) { heroSlide = i; nextHeroSlide(); }

// ========== الميزات ==========
function generateFeaturesSlides() {
    const container = document.getElementById('featuresSlides');
    if (!container) return;
    container.innerHTML = '';
    if (!siteData.features.slides?.length) { container.innerHTML = '<div class="container"><p style="text-align:center;">لا توجد مميزات</p></div>'; return; }
    siteData.features.slides.forEach((f, i) => {
        let div = document.createElement('div');
        div.className = 'feature-slide' + (i === featureSlide ? ' active' : '');
        if (i === 0) div.classList.add('active');
        div.innerHTML = `<div class="container"><div class="features-grid"><div class="feature-card"><div class="feature-icon-large"><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="35" stroke="#0066B3" stroke-width="2"/><path d="M40 20 C30 30,25 40,40 60 C55 40,50 30,40 20" fill="#00A3E0"/></svg></div><h3>${escapeHtml(f.title)}</h3><p>${escapeHtml(f.description)}</p></div></div></div>`;
        container.appendChild(div);
    });
    updateFeatureIndicators();
}

function updateFeatureIndicators() {
    let indicators = document.getElementById('featureIndicators');
    if (indicators && siteData.features.slides?.length) {
        indicators.innerHTML = '';
        siteData.features.slides.forEach((_, i) => {
            let ind = document.createElement('div');
            ind.className = 'feature-indicator' + (i === featureSlide ? ' active' : '');
            ind.onclick = () => goToFeatureSlide(i);
            indicators.appendChild(ind);
        });
    }
}
function nextFeatureSlide() { if (siteData.features.slides?.length) { featureSlide = (featureSlide + 1) % siteData.features.slides.length; updateFeatureDisplay(); } }
function prevFeatureSlide() { if (siteData.features.slides?.length) { featureSlide = (featureSlide - 1 + siteData.features.slides.length) % siteData.features.slides.length; updateFeatureDisplay(); } }
function goToFeatureSlide(i) { featureSlide = i; updateFeatureDisplay(); }
function updateFeatureDisplay() { document.querySelectorAll('.feature-slide').forEach((s, i) => s.classList.toggle('active', i === featureSlide)); document.querySelectorAll('.feature-indicator').forEach((ind, i) => ind.classList.toggle('active', i === featureSlide)); }

// ========== الخصائص ==========
function generatePropertiesSlides() {
    const container = document.getElementById('propertiesSlides');
    if (!container) return;
    container.innerHTML = '';
    if (!siteData.properties.slides?.length) { container.innerHTML = '<div class="container"><p style="color:white;text-align:center;">لا توجد خصائص</p></div>'; return; }
    console.log('🔄 عرض الخصائص:', siteData.properties.slides.length);
    siteData.properties.slides.forEach((slide, i) => {
        let itemsHtml = '';
        if (slide.items?.length) {
            slide.items.forEach(item => { itemsHtml += `<div class="property-item"><span class="prop-name">${escapeHtml(item.name)}:</span><span class="prop-value">${escapeHtml(item.value)}</span></div>`; });
        }
        let div = document.createElement('div');
        div.className = 'prop-slide' + (i === 0 ? ' active' : '');
        div.innerHTML = `<div class="container"><div class="section-header"><span class="section-badge">الخصائص</span><h2 style="color:white;">${escapeHtml(slide.title)}</h2></div><div class="properties-grid"><div class="property-card"><div class="property-list">${itemsHtml}</div></div></div></div>`;
        container.appendChild(div);
    });
    updatePropertyIndicators();
    console.log('✅ تم عرض ' + siteData.properties.slides.length + ' شرائح');
}

function updatePropertyIndicators() {
    let container = document.getElementById('propIndicators');
    if (container && siteData.properties.slides?.length) {
        container.innerHTML = '';
        siteData.properties.slides.forEach((_, i) => {
            let ind = document.createElement('div');
            ind.className = 'prop-indicator' + (i === propSlide ? ' active' : '');
            ind.onclick = () => goToPropSlide(i);
            container.appendChild(ind);
        });
    }
}
function nextPropSlide() { if (siteData.properties.slides?.length) { propSlide = (propSlide + 1) % siteData.properties.slides.length; updatePropDisplay(); } }
function prevPropSlide() { if (siteData.properties.slides?.length) { propSlide = (propSlide - 1 + siteData.properties.slides.length) % siteData.properties.slides.length; updatePropDisplay(); } }
function goToPropSlide(i) { propSlide = i; updatePropDisplay(); }
function updatePropDisplay() { document.querySelectorAll('.prop-slide').forEach((s, i) => s.classList.toggle('active', i === propSlide)); document.querySelectorAll('.prop-indicator').forEach((ind, i) => ind.classList.toggle('active', i === propSlide)); }

// ========== صور عن جَبأ ==========
async function initAboutSlideshow() {
    const container = document.getElementById('aboutSlideshow');
    if (!container) return;
    container.innerHTML = '';
    const images = await db.getImages('about');
    const defaultImages = ['https://placehold.co/800x500/0066B3/white?text=%D9%85%D9%8A%D8%A7%D9%87+%D8%AC%D8%A8%D8%A3', 'https://placehold.co/800x500/00A3E0/white?text=%D8%AA%D9%88%D8%A7%D8%B2%D9%86'];
    const srcs = images.length ? images.map(i => i.url) : defaultImages;
    srcs.forEach((src, i) => {
        let slide = document.createElement('div');
        slide.className = 'slideshow-slide' + (i === 0 ? ' active' : '');
        slide.style.backgroundImage = `url('${src}')`;
        slide.style.backgroundSize = 'contain';
        slide.style.backgroundPosition = 'center';
        slide.style.backgroundColor = '#f5f9fc';
        if (siteData.imageSettings.about.overlayText && images[i]?.label) slide.innerHTML = `<div class="overlay-text">${images[i].label}</div>`;
        container.appendChild(slide);
    });
    if (siteData.imageSettings.about.show) container.style.display = 'block';
    if (aboutInterval) clearInterval(aboutInterval);
    aboutInterval = setInterval(nextAboutSlide, 4000);
}
function nextAboutSlide() { const slides = document.querySelectorAll('#aboutSlideshow .slideshow-slide'); if (slides.length) { slides[aboutSlide].classList.remove('active'); aboutSlide = (aboutSlide + 1) % slides.length; slides[aboutSlide].classList.add('active'); } }

// ========== صور التواصل ==========
async function initContactSlideshow() {
    const container = document.getElementById('contactSlideshow');
    if (!container) return;
    container.innerHTML = '';
    const images = await db.getImages('contact');
    const defaultImages = ['https://placehold.co/800x500/25D366/white?text=%D9%88%D8%A7%D8%AA%D8%B3%D8%A7%D8%A8', 'https://placehold.co/800x500/0066B3/white?text=%D8%AA%D9%88%D8%A7%D8%B5%D9%84'];
    const srcs = images.length ? images.map(i => i.url) : defaultImages;
    srcs.forEach((src, i) => {
        let slide = document.createElement('div');
        slide.className = 'slideshow-slide' + (i === 0 ? ' active' : '');
        slide.style.backgroundImage = `url('${src}')`;
        slide.style.backgroundSize = 'contain';
        slide.style.backgroundPosition = 'center';
        slide.style.backgroundColor = '#f5f9fc';
        if (siteData.imageSettings.contact.overlayText && images[i]?.label) slide.innerHTML = `<div class="overlay-text">${images[i].label}</div>`;
        container.appendChild(slide);
    });
    if (siteData.imageSettings.contact.show) container.style.display = 'block';
    if (contactInterval) clearInterval(contactInterval);
    contactInterval = setInterval(nextContactSlide, 4000);
}
function nextContactSlide() { const slides = document.querySelectorAll('#contactSlideshow .slideshow-slide'); if (slides.length) { slides[contactSlide].classList.remove('active'); contactSlide = (contactSlide + 1) % slides.length; slides[contactSlide].classList.add('active'); } }

// ========== لوحة التحكم ==========
function openAdminPanel(e) {
    if (e) e.preventDefault();
    const pwd = prompt('🔐 أدخل كلمة المرور:');
    if (pwd === ADMIN_PASSWORD) { document.getElementById('adminModal').style.display = 'flex'; loadAdminPanel(); }
    else if (pwd) alert('❌ كلمة المرور غير صحيحة!');
}
function closeAdminPanel() { document.getElementById('adminModal').style.display = 'none'; }
function switchTab(tabName) {
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.getElementById('tab-' + tabName).classList.add('active');
    if (window.event?.target) window.event.target.classList.add('active');
}

function loadAdminPanel() {
    document.getElementById('heroTitle').value = siteData.hero.title;
    document.getElementById('heroTagline').value = siteData.hero.tagline;
    document.getElementById('heroSubtitle').value = siteData.hero.subtitle;
    document.getElementById('featuresSubtitle').value = siteData.features.subtitle;
    document.getElementById('whatsappNumber').value = siteData.contact.whatsapp;
    document.getElementById('phone1').value = siteData.contact.phone1;
    document.getElementById('phone2').value = siteData.contact.phone2;
    document.getElementById('slideshowInterval').value = siteData.slideshow.hero?.interval || 5000;
    document.querySelectorAll('.show-image-checkbox').forEach(cb => { if (siteData.imageSettings[cb.dataset.section]) cb.checked = siteData.imageSettings[cb.dataset.section].show; });
    document.querySelectorAll('.overlay-text-checkbox').forEach(cb => { if (siteData.imageSettings[cb.dataset.section]) cb.checked = siteData.imageSettings[cb.dataset.section].overlayText; });
    document.getElementById('enableAds').checked = siteData.ads.enabled;
    document.getElementById('adText').value = siteData.ads.text;
    document.getElementById('adBgColor').value = siteData.ads.bgColor;
    document.getElementById('adSpeed').value = siteData.ads.speed;
    loadFeaturesEditor();
    loadPropertiesEditor();
    loadBackupsList();
    loadImagesList();
}

// ========== إدارة الصور ==========
async function loadImagesList() {
    for (let section of ['hero', 'about', 'contact']) {
        let container = document.getElementById(`${section}ImagesList`);
        if (!container) continue;
        container.innerHTML = '';
        let images = await db.getImages(section);
        if (!images.length) { container.innerHTML = '<p>📭 لا توجد صور</p>'; continue; }
        images.forEach(img => {
            let div = document.createElement('div');
            div.className = 'image-item';
            div.innerHTML = `<img src="${img.url}" style="width:80px;height:80px;object-fit:cover;"><span>${escapeHtml(img.label || 'صورة')}</span><button onclick="deleteImageItem('${img.id}')">🗑️ حذف</button>`;
            container.appendChild(div);
        });
    }
}
window.deleteImageItem = async (id) => { if (confirm('⚠️ حذف؟')) { await db.deleteImage(id); loadImagesList(); initHeroSlideshow(); initAboutSlideshow(); initContactSlideshow(); alert('✅ تم الحذف'); } };
function showLabelModal(file, section) { pendingFile = file; pendingSection = section; document.getElementById('imageLabelModal').style.display = 'flex'; document.getElementById('imageLabelInput').value = file.name; }
function setupImageLabelModal() {
    document.getElementById('saveLabelBtn').onclick = async () => { let label = document.getElementById('imageLabelInput').value; document.getElementById('imageLabelModal').style.display = 'none'; await db.uploadImage(pendingFile, pendingSection, label); loadImagesList(); if (pendingSection === 'hero') initHeroSlideshow(); else if (pendingSection === 'about') initAboutSlideshow(); else initContactSlideshow(); alert('✅ تم الحفظ'); };
    document.getElementById('cancelLabelBtn').onclick = () => { document.getElementById('imageLabelModal').style.display = 'none'; pendingFile = null; };
}
window.handleImageUpload = (event, section) => { Array.from(event.target.files).forEach(file => showLabelModal(file, section)); };
function updateImageSettings() { siteData.slideshow.hero.interval = parseInt(document.getElementById('slideshowInterval').value) || 5000; document.querySelectorAll('.show-image-checkbox').forEach(cb => { if (siteData.imageSettings[cb.dataset.section]) siteData.imageSettings[cb.dataset.section].show = cb.checked; }); document.querySelectorAll('.overlay-text-checkbox').forEach(cb => { if (siteData.imageSettings[cb.dataset.section]) siteData.imageSettings[cb.dataset.section].overlayText = cb.checked; }); }
function saveImageSettings() { updateImageSettings(); saveSiteDataToCloud(); initAboutSlideshow(); initContactSlideshow(); alert('✅ تم حفظ إعدادات الصور'); }

// ========== إدارة المميزات ==========
function loadFeaturesEditor() {
    let container = document.getElementById('featuresEditorContainer');
    if (!container) return;
    container.innerHTML = '';
    siteData.features.slides.forEach((f, i) => {
        let div = document.createElement('div');
        div.className = 'property-slide-editor';
        div.style.marginBottom = '20px';
        div.style.padding = '15px';
        div.style.background = '#f5f9fc';
        div.style.borderRadius = '12px';
        div.innerHTML = `<h4>⭐ المميزة ${i+1}</h4><input type="text" class="slide-title" value="${escapeHtml(f.title)}" style="width:100%;padding:10px;margin-bottom:10px;border:1px solid #ddd;border-radius:8px;"><textarea class="slide-description" style="width:100%;padding:10px;border:1px solid #ddd;border-radius:8px;min-height:80px;">${escapeHtml(f.description)}</textarea><button onclick="removeFeatureSlide(${i})" style="background:#ff6b6b;color:white;border:none;padding:8px 15px;border-radius:6px;cursor:pointer;margin-top:10px;">🗑️ حذف</button>`;
        container.appendChild(div);
    });
}
window.addFeatureSlide = () => { siteData.features.slides.push({ title: 'مميزة جديدة', description: 'وصف المميزة' }); loadFeaturesEditor(); };
window.removeFeatureSlide = (i) => { if (confirm('⚠️ حذف؟')) { siteData.features.slides.splice(i, 1); loadFeaturesEditor(); } };
async function saveFeatures() { let newSlides = []; document.querySelectorAll('#featuresEditorContainer .property-slide-editor').forEach(div => { newSlides.push({ title: div.querySelector('.slide-title').value, description: div.querySelector('.slide-description').value }); }); siteData.features.slides = newSlides; await db.saveFeatures(newSlides); await saveSiteDataToCloud(); generateFeaturesSlides(); alert('✅ تم حفظ المميزات'); }

// ========== إدارة الخصائص ==========
function loadPropertiesEditor() {
    let container = document.getElementById('propertiesEditorContainer');
    if (!container) return;
    container.innerHTML = '';
    siteData.properties.slides.forEach((slide, i) => {
        let div = document.createElement('div');
        div.className = 'property-slide-editor';
        div.style.marginBottom = '20px';
        div.style.padding = '15px';
        div.style.background = '#f5f9fc';
        div.style.borderRadius = '12px';
        div.innerHTML = `<h4>📊 شريحة ${i+1}</h4><input type="text" class="slide-title" value="${escapeHtml(slide.title)}" style="width:100%;padding:10px;margin-bottom:10px;border:1px solid #ddd;border-radius:8px;"><div class="items-editor" id="items-${i}" style="margin-bottom:10px;"></div><div style="display:flex;gap:10px;"><button onclick="addPropertyItem(${i})" style="background:#00A3E0;color:white;border:none;padding:8px 15px;border-radius:6px;cursor:pointer;">+ إضافة خاصية</button><button onclick="removePropertySlide(${i})" style="background:#ff6b6b;color:white;border:none;padding:8px 15px;border-radius:6px;cursor:pointer;">🗑️ حذف الشريحة</button></div>`;
        container.appendChild(div);
        let itemsDiv = div.querySelector('.items-editor');
        slide.items.forEach((item, j) => {
            let itemDiv = document.createElement('div');
            itemDiv.className = 'item-editor';
            itemDiv.style.display = 'flex';
            itemDiv.style.gap = '10px';
            itemDiv.style.marginBottom = '10px';
            itemDiv.innerHTML = `<input type="text" class="item-name" value="${escapeHtml(item.name)}" style="flex:1;padding:8px;border:1px solid #ddd;border-radius:6px;"><input type="text" class="item-value" value="${escapeHtml(item.value)}" style="flex:2;padding:8px;border:1px solid #ddd;border-radius:6px;"><button onclick="removePropertyItem(${i},${j})" style="background:#ff6b6b;color:white;border:none;padding:8px 15px;border-radius:6px;cursor:pointer;">حذف</button>`;
            itemsDiv.appendChild(itemDiv);
        });
    });
}
window.addPropertySlide = () => { siteData.properties.slides.push({ title: 'شريحة جديدة', items: [{ name: 'خاصية جديدة', value: '' }] }); loadPropertiesEditor(); };
window.removePropertySlide = (i) => { if (confirm('⚠️ حذف؟')) { siteData.properties.slides.splice(i, 1); loadPropertiesEditor(); } };
window.addPropertyItem = (i) => { siteData.properties.slides[i].items.push({ name: 'خاصية جديدة', value: '' }); loadPropertiesEditor(); };
window.removePropertyItem = (i, j) => { siteData.properties.slides[i].items.splice(j, 1); loadPropertiesEditor(); };
async function saveProperties() { let newSlides = []; document.querySelectorAll('#propertiesEditorContainer .property-slide-editor').forEach(div => { let title = div.querySelector('.slide-title').value; let items = []; div.querySelectorAll('.item-editor').forEach(itemDiv => { items.push({ name: itemDiv.querySelector('.item-name').value, value: itemDiv.querySelector('.item-value').value }); }); newSlides.push({ title, items }); }); siteData.properties.slides = newSlides; await db.saveProperties(newSlides); await saveSiteDataToCloud(); generatePropertiesSlides(); alert('✅ تم حفظ الخصائص'); }

// ========== الإعلانات ==========
function updateAdsSettings() { siteData.ads.enabled = document.getElementById('enableAds').checked; siteData.ads.bgColor = document.getElementById('adBgColor').value; siteData.ads.speed = parseInt(document.getElementById('adSpeed').value) || 15; }
async function saveAdsSettings() { siteData.ads.text = document.getElementById('adText').value; updateAdsSettings(); await saveSiteDataToCloud(); initAdBanner(); alert('✅ تم حفظ الإعلانات'); }
function closeAdBanner() { document.getElementById('adBanner').style.display = 'none'; }
async function saveGeneralSettings() { siteData.hero.title = document.getElementById('heroTitle').value; siteData.hero.tagline = document.getElementById('heroTagline').value; siteData.hero.subtitle = document.getElementById('heroSubtitle').value; siteData.features.subtitle = document.getElementById('featuresSubtitle').value; siteData.contact.whatsapp = document.getElementById('whatsappNumber').value; siteData.contact.phone1 = document.getElementById('phone1').value; siteData.contact.phone2 = document.getElementById('phone2').value; await saveSiteDataToCloud(); applySiteData(); alert('✅ تم حفظ الإعدادات'); }
function updatePhoneLinks() { document.querySelectorAll('a[href*="wa.me"]').forEach(l => l.href = 'https://wa.me/967' + siteData.contact.whatsapp); document.querySelectorAll('a[href^="tel:"]').forEach(l => l.href = 'tel:+967' + siteData.contact.phone1); }

// ========== النسخ الاحتياطي ==========
async function loadBackupsList() {
    let container = document.getElementById('backupsList');
    if (!container) return;
    let backups = await db.getBackups();
    container.innerHTML = '<div class="backups-list"></div>';
    let list = container.querySelector('.backups-list');
    if (!backups.length) { list.innerHTML = '<p>📭 لا توجد نسخ</p>'; return; }
    backups.forEach(b => { let item = document.createElement('div'); item.className = 'backup-item'; item.style.cssText = 'display:flex;justify-content:space-between;align-items:center;padding:12px;margin-bottom:8px;background:#f5f9fc;border-radius:8px'; item.innerHTML = `<span>📅 ${b.label}</span><div><button onclick="restoreBackup('${b.id}')" style="background:#0066B3;color:white;border:none;padding:6px 12px;border-radius:6px;cursor:pointer;margin-left:8px;">🔄 استرجاع</button><button onclick="deleteBackupItem('${b.id}')" style="background:#ff6b6b;color:white;border:none;padding:6px 12px;border-radius:6px;cursor:pointer;">🗑️ حذف</button></div>`; list.appendChild(item); });
}
window.createBackupNow = async () => { await db.createBackup(siteData); alert('✅ تم إنشاء نسخة'); loadBackupsList(); };
window.restoreBackup = async (id) => { alert('🚧 قيد التطوير'); };
window.deleteBackupItem = async (id) => { if (confirm('⚠️ حذف؟')) { alert('🚧 قيد التطوير'); loadBackupsList(); } };
function exportDataAsJSON() { let a = document.createElement('a'); a.href = 'data:text/json,' + encodeURIComponent(JSON.stringify(siteData, null, 2)); a.download = `jiba-backup-${Date.now()}.json`; a.click(); }
function handleImport(e) { let file = e.target.files[0]; if (file) { let r = new FileReader(); r.onload = async ev => { try { siteData = JSON.parse(ev.target.result); await saveSiteDataToCloud(); applySiteData(); alert('✅ تم الاستيراد'); location.reload(); } catch(err) { alert('❌ خطأ: ' + err.message); } }; r.readAsText(file); } }

// ===== الإعلان المتحرك =====
function initAdBanner() {
    const banner = document.getElementById('adBanner');
    if (!banner) return;
    banner.style.display = siteData.ads.enabled ? 'flex' : 'none';
    banner.style.background = siteData.ads.bgColor;
    document.querySelectorAll('.ad-text').forEach(el => { if (el) el.textContent = siteData.ads.text; });
    const marquee = document.querySelector('.ad-marquee');
    if (marquee) marquee.style.animation = `marquee ${siteData.ads.speed}s linear infinite`;
}
function ensureMarqueeAnimation() { if (!document.querySelector('#marquee-style')) { const style = document.createElement('style'); style.id = 'marquee-style'; style.textContent = `@keyframes marquee { 0% { transform: translateX(100%); } 100% { transform: translateX(-100%); } } .ad-marquee { animation: marquee 15s linear infinite; white-space: nowrap; } .ad-banner:hover .ad-marquee { animation-play-state: paused; }`; document.head.appendChild(style); } }
function escapeHtml(text) { if (!text) return ''; const div = document.createElement('div'); div.textContent = text; return div.innerHTML; }

// تسجيل الدوال
window.openAdminPanel = openAdminPanel; window.closeAdminPanel = closeAdminPanel; window.switchTab = switchTab;
window.saveGeneralSettings = saveGeneralSettings; window.saveImageSettings = saveImageSettings; window.saveFeatures = saveFeatures;
window.saveProperties = saveProperties; window.saveAdsSettings = saveAdsSettings; window.closeAdBanner = closeAdBanner;
window.handleImageUpload = handleImageUpload; window.addFeatureSlide = addFeatureSlide; window.addPropertySlide = addPropertySlide;
window.exportDataAsJSON = exportDataAsJSON; window.handleImport = handleImport; window.createBackupNow = createBackupNow;
window.prevFeatureSlide = prevFeatureSlide; window.nextFeatureSlide = nextFeatureSlide; window.prevPropSlide = prevPropSlide; window.nextPropSlide = nextPropSlide;

console.log('✅ الموقع جاهز، كلمة المرور: jiba2024');