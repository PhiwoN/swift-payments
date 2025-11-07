
function addPreValidate(schema, options = {}) {
  const check = options.check || (() => true);

  schema.pre('validate', function (next) {
    const doc = this;
    schema.eachPath((pathName, schematype) => {
      if (pathName === '_id' || pathName === '__v') return;
      const val = doc.get(pathName);

      // run check only for non-null/defined fields or as required
      if (!check(val, { path: pathName, schematype })) {
        doc.invalidate(pathName, options.message || 'Invalid value');
      }
    });
    next();
  });
}

module.exports = addPreValidate;