const renderLine = (line, i) => {
  if (line.match(/^• /)) {
    return <li key={i} className="ml-4 list-disc">{renderInline(line.slice(2))}</li>;
  }
  if (line.match(/^\d+\. /)) {
    return <li key={i} className="ml-4 list-decimal">{renderInline(line.replace(/^\d+\. /, ""))}</li>;
  }
  if (line.trim() === "") return <br key={i} />;
  return <p key={i}>{renderInline(line)}</p>;
};

const renderInline = (text) => {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) =>
    part.startsWith("**") && part.endsWith("**")
      ? <strong key={i}>{part.slice(2, -2)}</strong>
      : part
  );
};

const PropertyDescription = ({ description }) => {
  if (!description) {
    return (
      <div className="bg-white p-8 rounded-lg shadow-sm">
        <h2 className="text-2xl font-serif text-gray-900 mb-4">Property Description</h2>
        <p className="text-gray-500">No description available</p>
      </div>
    );
  }

  const text = Array.isArray(description) ? description.join("\n") : description;
  const lines = text.split("\n");

  const grouped = [];
  let bulletGroup = [];
  let numberedGroup = [];

  lines.forEach((line, i) => {
    if (line.match(/^• /)) {
      if (numberedGroup.length) { grouped.push({ type: "ol", items: numberedGroup }); numberedGroup = []; }
      bulletGroup.push({ line, i });
    } else if (line.match(/^\d+\. /)) {
      if (bulletGroup.length) { grouped.push({ type: "ul", items: bulletGroup }); bulletGroup = []; }
      numberedGroup.push({ line, i });
    } else {
      if (bulletGroup.length) { grouped.push({ type: "ul", items: bulletGroup }); bulletGroup = []; }
      if (numberedGroup.length) { grouped.push({ type: "ol", items: numberedGroup }); numberedGroup = []; }
      grouped.push({ type: "line", line, i });
    }
  });
  if (bulletGroup.length) grouped.push({ type: "ul", items: bulletGroup });
  if (numberedGroup.length) grouped.push({ type: "ol", items: numberedGroup });

  return (
    <div className="bg-white p-8 rounded-lg shadow-sm">
      <h2 className="text-2xl font-serif text-gray-900 mb-4">Property Description</h2>
      <div className="text-gray-600 leading-relaxed text-[16px] space-y-2">
        {grouped.map((block, bi) => {
          if (block.type === "ul") return (
            <ul key={bi} className="list-disc list-inside space-y-1">
              {block.items.map(({ line, i }) => <li key={i}>{renderInline(line.slice(2))}</li>)}
            </ul>
          );
          if (block.type === "ol") return (
            <ol key={bi} className="list-decimal list-inside space-y-1">
              {block.items.map(({ line, i }) => <li key={i}>{renderInline(line.replace(/^\d+\. /, ""))}</li>)}
            </ol>
          );
          if (block.line?.trim() === "") return <div key={bi} className="h-2" />;
          return <p key={bi}>{renderInline(block.line)}</p>;
        })}
      </div>
    </div>
  );
};

export default PropertyDescription;
