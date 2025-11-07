//Validator function for security and data integrity
module.exports = function globalValidator(schema, options = {}) {
  const validatorFn = options.validator || (v => true); // default no-op
  const message = options.message || 'Invalid value';

  // Apply only to real paths (skip _id, __v) and optionally filter by type
  schema.eachPath((pathName, schematype) => {
    // Skip internal paths
    if (pathName === '_id' || pathName === '__v') return;

    // Optionally only for strings:
    // if (schematype.instance !== 'String') return;

    // If field already has validate, preserve it (or push another)
    const existing = schematype.options.validate;
    if (!existing) {
      schematype.options.validate = { validator: validatorFn, message };
    } else {
      // If existing is array, append; otherwise create array
      schematype.options.validate = Array.isArray(existing) ? existing.concat({ validator: validatorFn, message }) : [existing, { validator: validatorFn, message }];
    }
  });
};