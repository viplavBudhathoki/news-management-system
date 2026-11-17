import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ZoomIn, RotateCw, RotateCcw, Check, X, Move } from 'lucide-react';
import formStyles from '../styles/Forms.module.css';

const VIEW_SIZE = 240;
const OUTPUT_SIZE = 400;

export default function AvatarCropModal({ isOpen, imageSrc, onCancel, onApply }) {
  const imgRef = useRef(null);
  const dragStartRef = useRef(null);

  const [natSize, setNatSize] = useState({ w: 0, h: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [applying, setApplying] = useState(false);

  const isSwapped = rotation % 180 !== 0;
  const rotW = isSwapped ? natSize.h : natSize.w;
  const rotH = isSwapped ? natSize.w : natSize.h;
  const baseScale = rotW > 0 && rotH > 0 ? Math.max(VIEW_SIZE / rotW, VIEW_SIZE / rotH) : 1;

  const clampOffset = useCallback((x, y, z, rot) => {
    const swapped = rot % 180 !== 0;
    const rw = swapped ? natSize.h : natSize.w;
    const rh = swapped ? natSize.w : natSize.h;
    if (!rw || !rh) return { x: 0, y: 0 };

    const bs = Math.max(VIEW_SIZE / rw, VIEW_SIZE / rh);
    const maxX = Math.max(0, (rw * bs * z - VIEW_SIZE) / 2);
    const maxY = Math.max(0, (rh * bs * z - VIEW_SIZE) / 2);

    return {
      x: Math.min(maxX, Math.max(-maxX, x)),
      y: Math.min(maxY, Math.max(-maxY, y)),
    };
  }, [natSize]);

  useEffect(() => {
    if (isOpen) {
      setZoom(1);
      setRotation(0);
      setOffset({ x: 0, y: 0 });
      setNatSize({ w: 0, h: 0 });
      setApplying(false);
    }
  }, [isOpen, imageSrc]);

  if (!isOpen || !imageSrc) return null;

  const handleImageLoad = (e) => {
    setNatSize({
      w: e.currentTarget.naturalWidth,
      h: e.currentTarget.naturalHeight,
    });
    setOffset({ x: 0, y: 0 });
  };

  const handleZoomChange = (nextZoom) => {
    setZoom(nextZoom);
    setOffset((prev) => clampOffset(prev.x, prev.y, nextZoom, rotation));
  };

  const handleRotate = () => {
    const nextRot = (rotation + 90) % 360;
    setRotation(nextRot);
    setOffset((prev) => clampOffset(prev.x, prev.y, zoom, nextRot));
  };

  const handleReset = () => {
    setZoom(1);
    setRotation(0);
    setOffset({ x: 0, y: 0 });
  };

  const handlePointerDown = (e) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    dragStartRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      originX: offset.x,
      originY: offset.y,
    };
  };

  const handlePointerMove = (e) => {
    if (!dragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.startX;
    const dy = e.clientY - dragStartRef.current.startY;
    setOffset(clampOffset(dragStartRef.current.originX + dx, dragStartRef.current.originY + dy, zoom, rotation));
  };

  const handlePointerUp = () => {
    setDragging(false);
    dragStartRef.current = null;
  };

  const handleApplyCrop = () => {
    const imgEl = imgRef.current;
    if (!imgEl || !natSize.w || !natSize.h) return;

    setApplying(true);
    const canvas = document.createElement('canvas');
    canvas.width = OUTPUT_SIZE;
    canvas.height = OUTPUT_SIZE;
    const ctx = canvas.getContext('2d');
    const ratio = OUTPUT_SIZE / VIEW_SIZE;

    ctx.clearRect(0, 0, OUTPUT_SIZE, OUTPUT_SIZE);
    ctx.save();
    ctx.beginPath();
    ctx.arc(OUTPUT_SIZE / 2, OUTPUT_SIZE / 2, OUTPUT_SIZE / 2, 0, Math.PI * 2);
    ctx.clip();

    ctx.translate(OUTPUT_SIZE / 2 + offset.x * ratio, OUTPUT_SIZE / 2 + offset.y * ratio);
    ctx.rotate((rotation * Math.PI) / 180);

    const drawW = natSize.w * baseScale * zoom * ratio;
    const drawH = natSize.h * baseScale * zoom * ratio;
    ctx.drawImage(imgEl, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();

    canvas.toBlob((blob) => {
      setApplying(false);
      if (!blob) return;
      const croppedFile = new File([blob], 'avatar_cropped.png', { type: 'image/png' });
      const previewUrl = URL.createObjectURL(blob);
      onApply(croppedFile, previewUrl);
    }, 'image/png');
  };

  return (
    <div
      className={formStyles.modalOverlay}
      style={{ zIndex: 1150 }}
      onClick={() => !applying && onCancel()}
    >
      <div
        className={formStyles.modal}
        style={{ maxWidth: '420px' }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div className={formStyles.modalHeader}>
          <h3 className={formStyles.modalTitle}>Adjust &amp; Crop Profile Photo</h3>
          <button
            type="button"
            className={formStyles.modalClose}
            onClick={onCancel}
            disabled={applying}
          >
            <X size={20} />
          </button>
        </div>

        <div className={formStyles.modalBody} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            style={{
              position: 'relative',
              width: `${VIEW_SIZE}px`,
              height: `${VIEW_SIZE}px`,
              borderRadius: '12px',
              overflow: 'hidden',
              backgroundColor: '#0f172a',
              cursor: dragging ? 'grabbing' : 'grab',
              touchAction: 'none',
              userSelect: 'none',
              border: '1px solid var(--border-color)'
            }}
          >
            <img
              ref={imgRef}
              src={imageSrc}
              alt="Crop preview"
              crossOrigin="anonymous"
              onLoad={handleImageLoad}
              draggable={false}
              style={{
                position: 'absolute',
                left: `${VIEW_SIZE / 2 + offset.x}px`,
                top: `${VIEW_SIZE / 2 + offset.y}px`,
                width: natSize.w ? `${natSize.w * baseScale * zoom}px` : '100%',
                height: natSize.h ? `${natSize.h * baseScale * zoom}px` : '100%',
                transform: `translate(-50%, -50%) rotate(${rotation}deg)`,
                maxWidth: 'none',
                pointerEvents: 'none',
              }}
            />

            {/* Circular guide overlay */}
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: '50%',
                border: '2px solid rgba(255, 255, 255, 0.9)',
                boxShadow: '0 0 0 9999px rgba(15, 23, 42, 0.55)',
                pointerEvents: 'none',
              }}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            <Move size={13} />
            <span>Drag image to reposition inside circle</span>
          </div>

          {/* Zoom & Rotate controls */}
          <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <ZoomIn size={16} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
              <input
                type="range"
                min={1}
                max={3}
                step={0.05}
                value={zoom}
                onChange={(e) => handleZoomChange(Number(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--primary)', cursor: 'pointer' }}
              />
              <span style={{ fontSize: '0.8rem', fontWeight: '600', minWidth: '38px', textAlign: 'right' }}>
                {zoom.toFixed(1)}x
              </span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.6rem' }}>
              <button
                type="button"
                onClick={handleRotate}
                className={`${formStyles.btn} ${formStyles.btnSecondary}`}
                style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}
              >
                <RotateCw size={14} /> Rotate 90°
              </button>
              <button
                type="button"
                onClick={handleReset}
                className={`${formStyles.btn} ${formStyles.btnSecondary}`}
                style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}
              >
                <RotateCcw size={14} /> Reset
              </button>
            </div>
          </div>
        </div>

        <div className={formStyles.modalFooter}>
          <button
            type="button"
            onClick={onCancel}
            className={`${formStyles.btn} ${formStyles.btnSecondary}`}
            disabled={applying}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleApplyCrop}
            className={`${formStyles.btn} ${formStyles.btnPrimary}`}
            disabled={applying || !natSize.w}
          >
            <Check size={16} /> {applying ? 'Applying...' : 'Apply Crop'}
          </button>
        </div>
      </div>
    </div>
  );
}
