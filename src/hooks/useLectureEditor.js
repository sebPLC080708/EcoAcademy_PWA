export function useLectureEditor(blocks, onChange) {
  function handleAddBlock(type) {
    const newBlock =
      type === "list" ? { type: "list", items: [""] } : { type, text: "" };
    onChange([...blocks, newBlock]);
  }

  function handleDeleteBlock(index) {
    onChange(blocks.filter((_, i) => i !== index));
  }

  function handleBlockTextChange(index, value) {
    onChange(blocks.map((b, i) => (i === index ? { ...b, text: value } : b)));
  }

  function handleListItemChange(blockIndex, itemIndex, value) {
    onChange(
      blocks.map((b, i) =>
        i === blockIndex
          ? {
              ...b,
              items: b.items.map((item, ii) =>
                ii === itemIndex ? value : item,
              ),
            }
          : b,
      ),
    );
  }

  function handleAddListItem(blockIndex) {
    onChange(
      blocks.map((b, i) =>
        i === blockIndex ? { ...b, items: [...b.items, ""] } : b,
      ),
    );
  }

  function handleDeleteListItem(blockIndex, itemIndex) {
    onChange(
      blocks.map((b, i) =>
        i === blockIndex
          ? { ...b, items: b.items.filter((_, ii) => ii !== itemIndex) }
          : b,
      ),
    );
  }

  return {
    handleAddBlock,
    handleDeleteBlock,
    handleBlockTextChange,
    handleListItemChange,
    handleAddListItem,
    handleDeleteListItem,
  };
}
