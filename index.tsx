import React, { useState, useRef, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import { Download, Grid3x3, Image, Smartphone, Monitor, Tablet } from 'lucide-react';

const AfricanWallpaperApp = () => {
  const [selectedWallpapers, setSelectedWallpapers] = useState(new Set());
  const [aspectRatio, setAspectRatio] = useState('16:9');
  const [currentPage, setCurrentPage] = useState(1);
  const [density, setDensity] = useState(40);
  const canvasRef = useRef(null);
  const itemsPerPage = 12;

  const aspectRatios = [
    { name: '16:9 (Desktop)', value: '16:9', width: 1920, height: 1080, icon: Monitor },
    { name: '9:16 (Phone)', value: '9:16', width: 1080, height: 1920, icon: Smartphone },
    { name: '4:3 (Tablet)', value: '4:3', width: 2048, height: 1536, icon: Tablet },
    { name: '21:9 (Ultrawide)', value: '21:9', width: 2560, height: 1080, icon: Monitor },
    { name: '1:1 (Square)', value: '1:1', width: 1080, height: 1080, icon: Grid3x3 }
  ];

  const patterns = [
    { name: 'Adinkra', colors: ['#D4AF37', '#8B4513', '#000000', '#FF6B35'] },
    { name: 'Kente', colors: ['#FFD700', '#FF4500', '#008000', '#000080'] },
    { name: 'Mudcloth', colors: ['#8B7355', '#3E2723', '#FDFEFE', '#D2691E'] },
    { name: 'Ndebele', colors: ['#FF1493', '#00CED1', '#FFD700', '#000000'] },
    { name: 'Ankara', colors: ['#FF6B35', '#004E89', '#FFD23F', '#EE4266'] },
    { name: 'Shweshwe', colors: ['#003366', '#FFFFFF', '#8B0000', '#2E8B57'] },
    { name: 'Kitenge', colors: ['#FF8C00', '#4B0082', '#32CD32', '#DC143C'] },
    { name: 'Dashiki', colors: ['#FF69B4', '#1E90FF', '#FFD700', '#228B22'] }
  ];

  const generatePattern = (patternType, colors, w, h) => {
    const shapes = [];

    for (let i = 0; i < density; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const size = 20 + Math.random() * 60;
      const color = colors[Math.floor(Math.random() * colors.length)];
      const rotation = Math.random() * 360;
      const shapeType = Math.floor(Math.random() * 5);

      shapes.push({ x, y, size, color, rotation, shapeType, patternType: patternType.name });
    }

    return shapes;
  };

  const drawWallpaper = (canvas, patternIndex, ratio) => {
    const ctx = canvas.getContext('2d');
    const selectedRatio = aspectRatios.find(r => r.value === ratio);
    
    canvas.width = selectedRatio.width;
    canvas.height = selectedRatio.height;

    const pattern = patterns[patternIndex % patterns.length];
    const bgColors = ['#1a1a1a', '#2C1810', '#1B1B3A', '#0F2027'];
    ctx.fillStyle = bgColors[patternIndex % bgColors.length];
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const shapes = generatePattern(pattern, pattern.colors, canvas.width, canvas.height);

    shapes.forEach(shape => {
      ctx.save();
      ctx.translate(shape.x, shape.y);
      ctx.rotate((shape.rotation * Math.PI) / 180);
      ctx.strokeStyle = shape.color;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      switch (shape.shapeType) {
        case 0: // Spiral
          ctx.beginPath();
          for (let angle = 0; angle < Math.PI * 4; angle += 0.1) {
            const radius = (angle / (Math.PI * 4)) * shape.size;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            if (angle === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
          break;

        case 1: // Zigzag
          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const x = (i / 6) * shape.size - shape.size / 2;
            const y = (i % 2 === 0 ? -1 : 1) * (shape.size / 4);
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
          break;

        case 2: // Concentric circles
          for (let r = shape.size / 4; r < shape.size; r += shape.size / 6) {
            ctx.beginPath();
            ctx.arc(0, 0, r, 0, Math.PI * 2);
            ctx.stroke();
          }
          break;

        case 3: // Cross-hatch
          ctx.beginPath();
          for (let i = -shape.size / 2; i < shape.size / 2; i += 10) {
            ctx.moveTo(i, -shape.size / 2);
            ctx.lineTo(i, shape.size / 2);
            ctx.moveTo(-shape.size / 2, i);
            ctx.lineTo(shape.size / 2, i);
          }
          ctx.stroke();
          break;

        case 4: // Wavy line
          ctx.beginPath();
          for (let x = -shape.size / 2; x < shape.size / 2; x += 5) {
            const y = Math.sin(x / 10) * (shape.size / 4);
            if (x === -shape.size / 2) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
          break;
      }

      ctx.restore();
    });
  };

  const downloadWallpapers = () => {
    if (selectedWallpapers.size === 0) {
      alert('Please select at least one wallpaper to download');
      return;
    }

    const canvas = document.createElement('canvas');
    
    selectedWallpapers.forEach(index => {
      drawWallpaper(canvas, index, aspectRatio);
      
      canvas.toBlob(blob => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        const pattern = patterns[index % patterns.length];
        a.href = url;
        a.download = `african-wallpaper-${pattern.name}-${aspectRatio.replace(':', 'x')}-${index}.png`;
        a.click();
        URL.revokeObjectURL(url);
      });
    });
  };

  const toggleSelection = (index) => {
    const newSelection = new Set(selectedWallpapers);
    if (newSelection.has(index)) {
      newSelection.delete(index);
    } else {
      newSelection.add(index);
    }
    setSelectedWallpapers(newSelection);
  };

  const selectAll = () => {
    const allIndices = new Set(Array.from({ length: 200 }, (_, i) => i));
    setSelectedWallpapers(allIndices);
  };

  const deselectAll = () => {
    setSelectedWallpapers(new Set());
  };

  const totalPages = Math.ceil(200 / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, 200);

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-900 via-orange-800 to-red-900 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="bg-black/40 backdrop-blur-lg rounded-2xl p-6 mb-6 shadow-2xl border border-amber-500/30">
          <h1 className="text-4xl font-bold text-amber-100 mb-2 flex items-center gap-3">
            <Image className="w-10 h-10 text-amber-400" />
            African Scribbles Wallpaper Collection
          </h1>
          <p className="text-amber-200/80">Choose from 200+ unique African-inspired vectorized patterns</p>
        </div>

        <div className="bg-black/40 backdrop-blur-lg rounded-2xl p-6 mb-6 shadow-2xl border border-amber-500/30">
          <h2 className="text-xl font-semibold text-amber-100 mb-4">Select Aspect Ratio</h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {aspectRatios.map(ratio => {
              const Icon = ratio.icon;
              return (
                <button
                  key={ratio.value}
                  onClick={() => setAspectRatio(ratio.value)}
                  className={`p-4 rounded-xl transition-all ${
                    aspectRatio === ratio.value
                      ? 'bg-amber-500 text-black shadow-lg scale-105'
                      : 'bg-black/40 text-amber-100 hover:bg-black/60'
                  }`}
                >
                  <Icon className="w-6 h-6 mx-auto mb-2" />
                  <div className="text-sm font-semibold">{ratio.name}</div>
                  <div className="text-xs opacity-70">{ratio.width}×{ratio.height}</div>
                </button>
              );
            })}
          </div>
          <div className="mt-6">
            <label htmlFor="density-slider" className="block text-xl font-semibold text-amber-100 mb-2 text-center md:text-left">
              Pattern Density: <span className="font-bold text-amber-300">{density}</span>
            </label>
            <input
              id="density-slider"
              type="range"
              min="10"
              max="100"
              step="1"
              value={density}
              onChange={(e) => setDensity(Number(e.target.value))}
              className="w-full h-2 bg-black/40 rounded-lg appearance-none cursor-pointer accent-amber-500"
              aria-label="Pattern Density"
            />
          </div>
        </div>

        <div className="bg-black/40 backdrop-blur-lg rounded-2xl p-6 mb-6 shadow-2xl border border-amber-500/30">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <h2 className="text-xl font-semibold text-amber-100">
              Selected: {selectedWallpapers.size} wallpaper{selectedWallpapers.size !== 1 ? 's' : ''}
            </h2>
            <div className="flex gap-3">
              <button
                onClick={selectAll}
                className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg transition-colors"
              >
                Select All
              </button>
              <button
                onClick={deselectAll}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
              >
                Deselect All
              </button>
              <button
                onClick={downloadWallpapers}
                disabled={selectedWallpapers.size === 0}
                className="px-6 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-lg transition-colors flex items-center gap-2 font-semibold"
              >
                <Download className="w-5 h-5" />
                Download ({selectedWallpapers.size})
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: endIndex - startIndex }, (_, i) => {
              const index = startIndex + i;
              const isSelected = selectedWallpapers.has(index);
              const pattern = patterns[index % patterns.length];

              return (
                <div
                  key={index}
                  onClick={() => toggleSelection(index)}
                  className={`relative cursor-pointer rounded-xl overflow-hidden transition-all transform hover:scale-105 ${
                    isSelected ? 'ring-4 ring-amber-400 shadow-2xl' : 'ring-2 ring-white/20'
                  }`}
                >
                  <WallpaperPreview
                    patternIndex={index}
                    aspectRatio={aspectRatio}
                    pattern={pattern}
                    density={density}
                  />
                  {isSelected && (
                    <div className="absolute inset-0 bg-amber-400/30 flex items-center justify-center">
                      <div className="bg-amber-500 text-black rounded-full p-3 font-bold text-2xl">
                        ✓
                      </div>
                    </div>
                  )}
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3">
                    <div className="text-white font-semibold text-sm">{pattern.name} #{index + 1}</div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex justify-center items-center gap-4 mt-6">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-4 py-2 bg-amber-600 hover:bg-amber-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
            >
              Previous
            </button>
            <span className="text-amber-100 font-semibold">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="px-4 py-2 bg-amber-600 hover:bg-amber-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const WallpaperPreview = ({ patternIndex, aspectRatio, pattern, density }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      const w = 300;
      const h = 200;
      
      canvas.width = w;
      canvas.height = h;

      const bgColors = ['#1a1a1a', '#2C1810', '#1B1B3A', '#0F2027'];
      ctx.fillStyle = bgColors[patternIndex % bgColors.length];
      ctx.fillRect(0, 0, w, h);

      const shapes = [];
      const previewDensity = Math.floor(density / 2.5);

      for (let i = 0; i < previewDensity; i++) {
        const x = Math.random() * w;
        const y = Math.random() * h;
        const size = 15 + Math.random() * 40;
        const color = pattern.colors[Math.floor(Math.random() * pattern.colors.length)];
        const rotation = Math.random() * 360;
        const shapeType = Math.floor(Math.random() * 5);

        shapes.push({ x, y, size, color, rotation, shapeType });
      }

      shapes.forEach(shape => {
        ctx.save();
        ctx.translate(shape.x, shape.y);
        ctx.rotate((shape.rotation * Math.PI) / 180);
        ctx.strokeStyle = shape.color;
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        switch (shape.shapeType) {
          case 0:
            ctx.beginPath();
            for (let angle = 0; angle < Math.PI * 4; angle += 0.1) {
              const radius = (angle / (Math.PI * 4)) * shape.size;
              const x = Math.cos(angle) * radius;
              const y = Math.sin(angle) * radius;
              if (angle === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.stroke();
            break;

          case 1:
            ctx.beginPath();
            for (let i = 0; i < 6; i++) {
              const x = (i / 6) * shape.size - shape.size / 2;
              const y = (i % 2 === 0 ? -1 : 1) * (shape.size / 4);
              if (i === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.stroke();
            break;

          case 2:
            for (let r = shape.size / 4; r < shape.size; r += shape.size / 6) {
              ctx.beginPath();
              ctx.arc(0, 0, r, 0, Math.PI * 2);
              ctx.stroke();
            }
            break;

          case 3:
            ctx.beginPath();
            for (let i = -shape.size / 2; i < shape.size / 2; i += 8) {
              ctx.moveTo(i, -shape.size / 2);
              ctx.lineTo(i, shape.size / 2);
              ctx.moveTo(-shape.size / 2, i);
              ctx.lineTo(shape.size / 2, i);
            }
            ctx.stroke();
            break;

          case 4:
            ctx.beginPath();
            for (let x = -shape.size / 2; x < shape.size / 2; x += 3) {
              const y = Math.sin(x / 8) * (shape.size / 4);
              if (x === -shape.size / 2) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.stroke();
            break;
        }

        ctx.restore();
      });
    }
  }, [patternIndex, pattern, density]);

  return <canvas ref={canvasRef} className="w-full h-auto" />;
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <AfricanWallpaperApp />
  </React.StrictMode>
);
