export const required = (label) => ({ value }) => {
    if (value === undefined || value === null || String(value).trim() === "") {
        return `${label} is required`;
    }
    return undefined;
};

export const maxLength = (label, max) => ({ value }) => {
    if (Array.from(String(value ?? "")).length > max) {
        return `${label} must be ${max} characters or fewer`;
    }
    return undefined;
};

// Allows letters (including accented/Ñ), spaces, apostrophes, hyphens, and periods.
export const nameField = (label, { required: isRequired = false } = {}) => ({ value }) => {
    const v = String(value ?? "").trim();
    if (!v) return isRequired ? `${label} is required` : undefined;
    if (!/^[A-Za-zÀ-ÖØ-öø-ÿÑñ\s'.-]+$/.test(v)) {
        return `${label} must not contain numbers or special characters`;
    }
    return undefined;
};

export const nameOrNAField = (label, { required: isRequired = false } = {}) => (ctx) => {
    if (String(ctx.value ?? "").trim().toUpperCase() === "N/A") return undefined;
    return nameField(label, { required: isRequired })(ctx);
};

// Compose multiple field validators (TanStack Form supplies { value, fieldApi }).
export const composeValidators = (...validators) => (ctx) => {
    for (const validator of validators) {
        const error = validator(ctx);
        if (error) return error;
    }
    return undefined;
};

export const validateOnChangeAndSubmit = (validator) => ({
    onChange: validator,
    onSubmit: validator,
});
