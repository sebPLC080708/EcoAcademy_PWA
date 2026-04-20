export function randomArray(array, limit) {
  // Creamos una copia para no modificar el array original (inmutabilidad)
  const newArray = [...array];

  //Fisher-Yates
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    // Intercambio de elementos usando desestructuración
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }

  // Devolvemos solo la cantidad solicitada usando slice
  return newArray.slice(0, limit);
}
