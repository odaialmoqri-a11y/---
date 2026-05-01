// supabase-config.js
// إعدادات قاعدة البيانات السحابية - Supabase

const SUPABASE_URL = 'https://nqgclbheiekgmxzdkuaf.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_YFPVtd8dmHihk01Mwux9hg_Vd1qQdAs';

// تهيئة الاتصال
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ============================================
// دوال قاعدة البيانات
// ============================================

// حفظ بيانات الموقع
async function saveSiteData(data) {
    try {
        const { error } = await supabase
            .from('site_data')
            .upsert({ id: 'mainData', data: data, updated_at: new Date() });
        if (error) throw error;
        console.log('✅ تم حفظ البيانات');
        return true;
    } catch (error) {
        console.error('❌ خطأ في الحفظ:', error);
        return false;
    }
}

// استرجاع بيانات الموقع
async function getSiteData() {
    try {
        const { data, error } = await supabase
            .from('site_data')
            .select('data')
            .eq('id', 'mainData')
            .single();
        if (error) throw error;
        return data?.data || null;
    } catch (error) {
        return null;
    }
}

// رفع صورة
async function uploadImage(file, section, label) {
    try {
        const fileName = `${section}/${Date.now()}_${file.name.replace(/[^a-zA-Z0-9.]/g, '_')}`;
        
        const { error: uploadError } = await supabase.storage
            .from('site-images')
            .upload(fileName, file);
        
        if (uploadError) throw uploadError;
        
        const { data: urlData } = supabase.storage
            .from('site-images')
            .getPublicUrl(fileName);
        
        await supabase.from('images').insert({
            id: fileName,
            section: section,
            url: urlData.publicUrl,
            label: label || file.name
        });
        
        return urlData.publicUrl;
    } catch (error) {
        console.error('❌ خطأ في رفع الصورة:', error);
        return null;
    }
}

// استرجاع الصور
async function getImages(section) {
    try {
        const { data, error } = await supabase
            .from('images')
            .select('*')
            .eq('section', section)
            .order('created_at', { ascending: false });
        
        if (error) throw error;
        return data || [];
    } catch (error) {
        return [];
    }
}

// حذف صورة
async function deleteImage(imageId) {
    try {
        await supabase.storage.from('site-images').remove([imageId]);
        await supabase.from('images').delete().eq('id', imageId);
        return true;
    } catch (error) {
        return false;
    }
}

// استرجاع المميزات
async function getFeatures() {
    try {
        const { data, error } = await supabase
            .from('features')
            .select('*')
            .order('order_index', { ascending: true });
        
        if (error) throw error;
        return data || [];
    } catch (error) {
        return [];
    }
}

// استرجاع الخصائص
async function getProperties() {
    try {
        const { data, error } = await supabase
            .from('properties')
            .select('*')
            .order('order_index', { ascending: true });
        
        if (error) throw error;
        return data || [];
    } catch (error) {
        return [];
    }
}

// حفظ المميزات
async function saveFeatures(features) {
    try {
        await supabase.from('features').delete().neq('id', 0);
        for (let i = 0; i < features.length; i++) {
            await supabase.from('features').insert({
                title: features[i].title,
                description: features[i].description,
                order_index: i + 1
            });
        }
        return true;
    } catch (error) {
        return false;
    }
}

// حفظ الخصائص
async function saveProperties(properties) {
    try {
        await supabase.from('properties').delete().neq('id', 0);
        for (let i = 0; i < properties.length; i++) {
            await supabase.from('properties').insert({
                category: properties[i].title,
                items: JSON.stringify(properties[i].items),
                order_index: i + 1
            });
        }
        return true;
    } catch (error) {
        return false;
    }
}

// نسخ احتياطي
async function createBackup(data) {
    try {
        await supabase.from('backups').insert({
            id: `backup_${Date.now()}`,
            data: data,
            label: new Date().toLocaleString('ar-SA')
        });
        return true;
    } catch (error) {
        return false;
    }
}

async function getBackups() {
    try {
        const { data, error } = await supabase
            .from('backups')
            .select('*')
            .order('created_at', { ascending: false });
        if (error) throw error;
        return data || [];
    } catch (error) {
        return [];
    }
}

// تصدير الدوال
window.db = {
    saveSiteData, getSiteData, uploadImage, getImages, deleteImage,
    getFeatures, getProperties, saveFeatures, saveProperties,
    createBackup, getBackups
};

console.log('✅ Supabase جاهز');