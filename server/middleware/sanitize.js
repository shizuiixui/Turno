function sanitizeObject(obj) {
    if(!obj || typeof obj !='object')return;

    if(Array.isArray(obj)) {
        for (let i = 0; i<obj.length;i++) {
            if(typeof obj[i]==='string') {
                obj[i] = obj[i].replace(/\0/g, '').trim();
            } else {
                sanitizeObject(obj[i]);
            }
        }
        return;
    }

    for (const key of Object.keys(obj)) {
        if(key.startsWith('$') || key.includes('.')) {
            delete obj[key];
            continue;
        }

        const value = obj[key];
        if(typeof value ==='string') {
            obj[key] = value.replace(/\0/g,'').trim();
        } else if (value && typeof value === 'object') {
            sanitizeObject(value);
        }
    }
}

export const sanitizeRequest = (req, res, next) => {
    sanitizeObject(req.body);
    sanitizeObject(req.query);
    sanitizeObject(req.params);
    next();
};