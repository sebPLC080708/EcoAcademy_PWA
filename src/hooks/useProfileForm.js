import { useState } from "react";
import validators from "../utils/validators";

export function useProfileForm(initialData) {
  // Pasa el objeto con la info de usuario
  const [formData, setFormData] = useState({
    //Estos datos se muestran en los inputs
    name: initialData.name,
    email: initialData.email,
    school: initialData.school,
    username: initialData.username,
    role: initialData.role,
  });

  const [errors, setErrors] = useState({}); //Objeto de errores que se mostraran

  function validate(field, value) {
    setErrors((prev) => {
      const next = { ...prev }; //Crea un nuevo objeto de errores a partir del anterior
      const error = validators[field]?.(value); //Regresa un string si hay error, si no, regresa null

      if (error) {
        //Si hay error (string) crea una nueva entry cuya key es el nombre del campo y el valor es el string que dice el error
        next[field] = error;
      } else {
        //Si no hay error, aseguramos que en el objeto de errores que regresaremos no haya entries de este campo
        delete next[field];
      }

      return next; //Se regresa la entry a agregar al objeto de errores
    });
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value })); //Actualiza el campo especifico
    validate(name, value); //Verifica si el campo con la info nueva esta en regla
  }

  function validateAll() {
    //Se activa cuando el usuario envia el form
    const newErrors = {}; //Nuevo objeto de errores
    Object.keys(formData).forEach((field) => {
      //Object.Keys da un array con los nombres de las keys [name, email, school, username] y a ese array se le puede hacer un forEach()
      const error = validators[field]?.(formData[field]); //Regresa un string si hay un error, si no, regresa null
      if (error) newErrors[field] = error; //Si hay un error(string), crea una entry en el nuevo ovjeto de errores con el string como valor
    });
    setErrors(newErrors); //Se actualiza el estado con el nuevo objeto de errores
    return Object.keys(newErrors).length === 0; //Se hace Object.Keys en el nuevo objeto de errores para transformar sus keys en un array, se mide la longitud de ese array. Si es 0 no hay errores, da true, si es mas de 0, hay errores y regresa false
  }

  function getChangedFields(original, current) {
    const changes = {};

    Object.keys(current).forEach((key) => {
      if (current[key] !== original[key]) {
        changes[key] = current[key];
      }
    });

    return changes;
  }

  return { formData, errors, handleChange, validateAll, getChangedFields }; //Regresa el objeto con la info en el formulario actual, los errores que hay y las funciones
}
