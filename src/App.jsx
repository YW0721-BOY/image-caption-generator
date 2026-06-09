import React, { useState, useRef, useCallback } from 'react';
import { Upload, Download, Image as ImageIcon, CheckCircle, Type, Settings2, FileText, ImagePlus } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

function App() {
  const [image, setImage] = useState(null);
  const [fileName, setFileName] = useState('');
  const [subtitleHeight, setSubtitleHeight] = useState(50);
  const [fontSize, setFontSize] = useState(40);
  const [fontColor, setFontColor] = useState('#FFFFFF');
  const [outlineColor, setOutlineColor] = useState('#000000');
  const [outlineWidth, setOutlineWidth] = useState(3);
  const [bgColor, setBgColor] = useState('#000000');
  const [bgOpacity, setBgOpacity] = useState(0.7);
  const [bgPadding, setBgPadding] = useState(20);
  const [showWatermark, setShowWatermark] = useState(true);
  const [watermarkOpacity, setWatermarkOpacity] = useState(0.4);
  const [fontFamily, setFontFamily] = useState('sans-serif');
  const [fontWeight, setFontWeight] = useState('normal');
  const [subtitleText, setSubtitleText] = useState('请输入字幕内容，支持多行文本...\n\n例如：\n别吵\n我在给自己写网站呢\n对，这牛头');
  const [previewUrl, setPreviewUrl] = useState('');
  const [showToast, setShowToast] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);

  const handleFile = (file) => {
    if (file && file.type.startsWith('image/')) {
      setFileName(file.name);
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          setImage(img);
        };
        img.src = event.target.result;
      };
      reader.readAsDataURL(file);
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    handleFile(file);
  };

  const onDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const onDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const onDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    handleFile(file);
  }, []);

  const generateImage = () => {
    if (!image) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const lines = subtitleText.split('\n').filter(line => line.trim() !== '');
    const lineCount = lines.length;

    const originalWidth = image.width;
    const originalHeight = image.height;
    
    const finalHeight = (originalHeight - subtitleHeight) + (lineCount * subtitleHeight);
    
    canvas.width = originalWidth;
    canvas.height = finalHeight;

    ctx.drawImage(
      image, 
      0, 0, originalWidth, originalHeight - subtitleHeight,
      0, 0, originalWidth, originalHeight - subtitleHeight
    );

    const sliceSourceY = originalHeight - subtitleHeight;
    
    lines.forEach((line, index) => {
      const destY = (originalHeight - subtitleHeight) + (index * subtitleHeight);
      
      ctx.drawImage(
        image,
        0, sliceSourceY, originalWidth, subtitleHeight,
        0, destY, originalWidth, subtitleHeight
      );

      if (bgOpacity > 0) {
        ctx.save();
        ctx.globalAlpha = bgOpacity;
        ctx.fillStyle = bgColor;
        ctx.fillRect(0, destY, originalWidth, subtitleHeight);
        ctx.restore();
      }

      ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
      ctx.fillStyle = fontColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      
      if (outlineWidth > 0) {
        ctx.strokeStyle = outlineColor;
        ctx.lineWidth = outlineWidth;
        ctx.lineJoin = 'round';
        ctx.strokeText(line, originalWidth / 2, destY + (subtitleHeight / 2));
      }
      
      ctx.fillText(line, originalWidth / 2, destY + (subtitleHeight / 2));
    });

    // 3. Add Watermark
    if (showWatermark) {
      ctx.save();
      const watermarkText = 'By李五的AI小工具';
      const watermarkFontSize = Math.max(12, Math.floor(originalWidth / 40)); // Dynamic size
      ctx.font = `italic ${watermarkFontSize}px sans-serif`;
      ctx.globalAlpha = watermarkOpacity;
      ctx.fillStyle = fontColor === '#FFFFFF' ? '#FFFFFF' : fontColor;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'bottom';
      
      // Position: bottom right with margin
      const margin = watermarkFontSize;
      ctx.fillText(watermarkText, originalWidth - margin, finalHeight - margin);
      ctx.restore();
    }

    setPreviewUrl(canvas.toDataURL('image/png'));
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  const downloadImage = () => {
    if (!previewUrl) return;
    const link = document.createElement('a');
    link.download = `subtitle_${fileName || 'image'}.png`;
    link.href = previewUrl;
    link.click();
  };

  return (
    <div className="h-screen flex flex-col bg-[#f0f2f5] font-sans overflow-hidden">
      {/* Header Section - Compact */}
      <header className="bg-gradient-to-r from-[#6366f1] to-[#a855f7] py-4 px-4 shadow-md text-center shrink-0">
        <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight flex items-center justify-center gap-3">
          图片字幕生成器
          <span className="text-sm md:text-base font-medium opacity-80 bg-white/20 px-3 py-1 rounded-full">By 李五</span>
        </h1>
      </header>

      <main className="flex-1 max-w-[1600px] mx-auto w-full p-4 md:p-6 min-h-0">
        <div className="bg-white rounded-[1.5rem] shadow-xl border border-white/20 h-full flex flex-col lg:flex-row gap-6 p-4 md:p-6 overflow-hidden">
          
          {/* Left Configuration Panel - Expanded to 500px */}
          <div className="w-full lg:w-[500px] shrink-0 flex flex-col h-full overflow-hidden">
            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-6">
              
              {/* 1. Upload Section - Smaller */}
              <section className="space-y-3">
                <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                  <ImagePlus className="w-5 h-5 text-indigo-500" /> 选择图片
                </h2>
                <div 
                  onDragOver={onDragOver}
                  onDragLeave={onDragLeave}
                  onDrop={onDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={cn(
                    "relative group cursor-pointer rounded-xl border-2 border-dashed transition-all duration-300 p-4 flex flex-col items-center justify-center text-center",
                    isDragging 
                      ? "border-indigo-500 bg-indigo-50" 
                      : "border-gray-200 bg-gray-50 hover:border-indigo-400 hover:bg-white"
                  )}
                >
                  <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" />
                  <div className="w-10 h-10 bg-white rounded-lg shadow-sm flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                    <Upload className="w-5 h-5 text-indigo-500" />
                  </div>
                  <div className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-bold text-sm shadow-md group-hover:bg-indigo-700 transition-colors">
                    点击或拖拽上传
                  </div>
                  {fileName && <p className="mt-2 text-indigo-600 font-bold text-xs truncate max-w-full px-2">{fileName}</p>}
                </div>
              </section>

              {/* 2. Subtitle Content - Compact */}
              <section className="space-y-3">
                <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-indigo-500" /> 字幕内容
                </h2>
                <textarea 
                  rows={4}
                  value={subtitleText}
                  onChange={(e) => setSubtitleText(e.target.value)}
                  placeholder="输入字幕内容..."
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:bg-white outline-none transition-all shadow-sm text-sm text-gray-700 resize-none font-medium"
                />
              </section>

              {/* 3. Subtitle Style - Grid 2 columns */}
              <section className="space-y-3">
                <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                  <Settings2 className="w-5 h-5 text-indigo-500" /> 字幕样式
                </h2>
                <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 grid grid-cols-2 gap-x-4 gap-y-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-500">字体大小</label>
                    <input 
                      type="number" value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))}
                      className="w-full bg-white border border-gray-200 rounded-lg px-3 py-1.5 focus:ring-2 focus:ring-indigo-500 outline-none text-sm shadow-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-500">行高 (px)</label>
                    <input 
                      type="number" value={subtitleHeight} onChange={(e) => setSubtitleHeight(Number(e.target.value))}
                      className="w-full bg-white border border-gray-200 rounded-lg px-3 py-1.5 focus:ring-2 focus:ring-indigo-500 outline-none text-sm shadow-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-500">字体颜色</label>
                    <div className="flex items-center gap-2 bg-white p-1.5 rounded-lg border border-gray-200 shadow-sm">
                      <input type="color" value={fontColor} onChange={(e) => setFontColor(e.target.value)} className="w-6 h-6 p-0 border-none rounded cursor-pointer" />
                      <span className="text-[10px] font-mono text-gray-400 uppercase">{fontColor}</span>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-500">轮廓颜色</label>
                    <div className="flex items-center gap-2 bg-white p-1.5 rounded-lg border border-gray-200 shadow-sm">
                      <input type="color" value={outlineColor} onChange={(e) => setOutlineColor(e.target.value)} className="w-6 h-6 p-0 border-none rounded cursor-pointer" />
                      <span className="text-[10px] font-mono text-gray-400 uppercase">{outlineColor}</span>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-500">轮廓宽度</label>
                    <input 
                      type="number" value={outlineWidth} onChange={(e) => setOutlineWidth(Number(e.target.value))}
                      className="w-full bg-white border border-gray-200 rounded-lg px-3 py-1.5 focus:ring-2 focus:ring-indigo-500 outline-none text-sm shadow-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-500">背景颜色</label>
                    <div className="flex items-center gap-2 bg-white p-1.5 rounded-lg border border-gray-200 shadow-sm">
                      <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="w-6 h-6 p-0 border-none rounded cursor-pointer" />
                      <span className="text-[10px] font-mono text-gray-400 uppercase">{bgColor}</span>
                    </div>
                  </div>
                  
                  <div className="col-span-2 space-y-4 pt-1">
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-[11px] font-bold text-gray-500">
                        <label>背景透明度</label>
                        <span className="text-indigo-600">{bgOpacity}</span>
                      </div>
                      <input type="range" min="0" max="1" step="0.1" value={bgOpacity} onChange={(e) => setBgOpacity(Number(e.target.value))} className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600" />
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-[11px] font-bold text-gray-500">
                        <label>背景内边距</label>
                        <span className="text-indigo-600">{bgPadding}px</span>
                      </div>
                      <input type="range" min="0" max="100" step="1" value={bgPadding} onChange={(e) => setBgPadding(Number(e.target.value))} className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600" />
                    </div>
                  </div>
                </div>
              </section>

              {/* 4. Watermark Section */}
              <section className="space-y-3">
                <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                  <span className="text-xl">🛡️</span> 专属水印
                </h2>
                <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 space-y-4">
                  <div className="flex justify-between items-center">
                    <label className="text-sm font-bold text-gray-600">显示水印</label>
                    <button 
                      onClick={() => setShowWatermark(!showWatermark)}
                      className={cn(
                        "w-12 h-6 rounded-full transition-colors relative",
                        showWatermark ? "bg-indigo-600" : "bg-gray-300"
                      )}
                    >
                      <div className={cn(
                        "absolute top-1 w-4 h-4 bg-white rounded-full transition-all",
                        showWatermark ? "left-7" : "left-1"
                      )} />
                    </button>
                  </div>
                  {showWatermark && (
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-[11px] font-bold text-gray-500">
                        <label>水印透明度</label>
                        <span className="text-indigo-600">{watermarkOpacity}</span>
                      </div>
                      <input 
                        type="range" min="0.1" max="1" step="0.1" 
                        value={watermarkOpacity} 
                        onChange={(e) => setWatermarkOpacity(Number(e.target.value))} 
                        className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600" 
                      />
                      <p className="text-[10px] text-gray-400 italic">内容：By李五的AI小工具</p>
                    </div>
                  )}
                </div>
              </section>
            </div>

            {/* 5. Actions - Fixed at bottom of panel */}
            <div className="flex gap-3 pt-4 border-t border-gray-100 mt-4 shrink-0">
              <button 
                onClick={generateImage} disabled={!image}
                className={cn(
                  "flex-1 bg-green-500 text-white py-3 rounded-xl font-bold text-sm transition-all shadow-md flex items-center justify-center gap-2",
                  !image ? "opacity-50 cursor-not-allowed" : "hover:bg-green-600 active:scale-95"
                )}
              >
                📸 生成图片
              </button>
              <button 
                onClick={downloadImage} disabled={!previewUrl}
                className={cn(
                  "flex-1 bg-gray-400 text-white py-3 rounded-xl font-bold text-sm transition-all shadow-md flex items-center justify-center gap-2",
                  !previewUrl ? "opacity-50 cursor-not-allowed" : "hover:bg-gray-500 active:scale-95"
                )}
              >
                💾 保存图片
              </button>
            </div>
          </div>

          {/* Right Preview Panel - Flexible & High Quality */}
          <div className="flex-1 min-h-0 relative bg-gray-50/50 rounded-2xl border-2 border-dashed border-gray-100 flex items-center justify-center p-4">
            {previewUrl ? (
              <div className="relative h-full w-full flex items-center justify-center animate-in fade-in zoom-in duration-500">
                <img src={previewUrl} alt="Preview" className="max-w-full max-h-full object-contain rounded-xl shadow-2xl ring-4 ring-white" />
              </div>
            ) : (
              <div className="text-gray-300 flex flex-col items-center text-center max-w-xs px-4">
                <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center mb-4">
                  <ImageIcon size={32} strokeWidth={1.5} className="text-gray-200" />
                </div>
                <h3 className="text-xl font-extrabold text-gray-400 mb-2">预览区域</h3>
                <p className="text-xs text-gray-400 font-medium leading-relaxed">
                  请上传图片并输入字幕内容，点击“生成”预览。
                </p>
              </div>
            )}
            
            {/* Success Toast */}
            {showToast && (
              <div className="absolute top-6 left-1/2 -translate-x-1/2 bg-indigo-600 text-white px-6 py-2 rounded-full shadow-xl flex items-center gap-2 animate-in slide-in-from-top-4 duration-300 z-50">
                <CheckCircle size={18} className="text-indigo-200" />
                <span className="font-bold text-sm">生成成功！</span>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Hidden Canvas */}
      <canvas ref={canvasRef} className="hidden" />
      
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e2e8f0;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #cbd5e1;
        }
      `}</style>
    </div>
  );
}

export default App;
