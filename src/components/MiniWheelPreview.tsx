import React from 'react';
import { getContrastTextColor } from '../data/defaultWheels';
import { WheelSlice } from '../types/wheel';

interface MiniWheelPreviewProps {
  slices: WheelSlice[];
  size?: number;
  showLabels?: boolean;
  textSize?: number;
  autoTextSize?: boolean;
  sliceRepeat?: number;
  className?: string;
}

export const MiniWheelPreview: React.FC<MiniWheelPreviewProps> = React.memo(
  function MiniWheelPreview({
    slices,
    size = 84,
    showLabels = false,
    textSize,
    autoTextSize = true,
    sliceRepeat = 1,
    className = '',
  }) {
    const baseSlices =
      slices.length > 0
        ? slices
        : [{ id: 'empty', label: 'Empty', emoji: '', color: '#333333' }];

    const repeatCount = Math.max(1, Math.min(5, Math.round(sliceRepeat)));
    const safeSlices =
      repeatCount > 1
        ? Array.from({ length: repeatCount }, () => baseSlices).flat()
        : baseSlices;

    const cx = 100;
    const cy = 100;
    const radius = 96;
    const rimWidth = 6;
    const count = safeSlices.length;

    const describeArc = (startAngle: number, endAngle: number) => {
      const startRad = startAngle - Math.PI / 2;
      const endRad = endAngle - Math.PI / 2;
      const x1 = cx + radius * Math.cos(startRad);
      const y1 = cy + radius * Math.sin(startRad);
      const x2 = cx + radius * Math.cos(endRad);
      const y2 = cy + radius * Math.sin(endRad);
      const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;
      return `M ${cx} ${cy} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} Z`;
    };

    const truncateLabel = (text: string, maxChars: number) => {
      const clean = text.trim();
      if (clean.length <= maxChars) return clean;
      return `${clean.slice(0, maxChars - 1)}…`;
    };

    const autoFontSize =
      count <= 6 ? 12 : count <= 8 ? 10.5 : count <= 12 ? 9 : 7.5;
    const labelFontSize =
      !autoTextSize && typeof textSize === 'number'
        ? Math.max(6.2, Math.min(16, textSize * 0.45))
        : autoFontSize;
    const maxLabelChars = count <= 6 ? 10 : count <= 10 ? 9 : 8;
    const outerTextX = cx + radius - rimWidth - 5;
    const innerEmojiX = cx + 36;

    return (
      <div
        className={`relative shrink-0 select-none ${className}`}
        style={{ width: size, maxWidth: '100%', aspectRatio: '1 / 1' }}
        aria-hidden="true"
      >
        <svg
          viewBox="0 0 200 200"
          className="h-full w-full drop-shadow-[0_3px_8px_rgba(0,0,0,0.28)]"
        >
          {/* Borderless colorful slices */}
          {count === 1 ? (
            <circle cx={cx} cy={cy} r={radius} fill={safeSlices[0].color} />
          ) : (
            safeSlices.map((slice, idx) => {
              const sliceAngle = (Math.PI * 2) / count;
              const start = idx * sliceAngle;
              const end = (idx + 1) * sliceAngle;
              const midDeg = (((start + end) / 2) * 180) / Math.PI - 90;
              const textColor =
                slice.textColor || getContrastTextColor(slice.color);
              const trimmedEmoji = slice.emoji ? slice.emoji.trim() : '';
              const labelText = truncateLabel(slice.label, maxLabelChars);

              return (
                <g key={`${slice.id}-${idx}`}>
                  <path
                    d={describeArc(start, end)}
                    fill={slice.color}
                    stroke={slice.color}
                    strokeWidth="0.6"
                  />
                  {showLabels && (
                    <g transform={`rotate(${midDeg} ${cx} ${cy})`}>
                      <text
                        x={outerTextX}
                        y={cy}
                        fill={textColor}
                        fontSize={labelFontSize}
                        fontWeight="700"
                        fontFamily="'Times New Roman', Times, 'Noto Serif Khmer', serif"
                        textAnchor="end"
                        dominantBaseline="central"
                      >
                        {labelText}
                      </text>
                      {trimmedEmoji && (
                        <text
                          x={innerEmojiX}
                          y={cy}
                          fontSize={Math.max(7.5, labelFontSize * 1.1)}
                          textAnchor="middle"
                          dominantBaseline="central"
                        >
                          {trimmedEmoji}
                        </text>
                      )}
                    </g>
                  )}
                </g>
              );
            })
          )}

          {/* Subtle semi-transparent white outer rim ring (~6% of radius) */}
          <circle
            cx={cx}
            cy={cy}
            r={radius - rimWidth / 2}
            fill="none"
            stroke="rgba(255, 255, 255, 0.24)"
            strokeWidth={rimWidth}
          />
          <circle
            cx={cx}
            cy={cy}
            r={radius - 0.6}
            fill="none"
            stroke="rgba(255, 255, 255, 0.32)"
            strokeWidth="1.2"
          />

          {/* Center Black Spin Hub with Crisp White Border & Integrated 12-O'Clock Pointer */}
          <path
            d="M 100 66 L 109.5 82.8 A 20.5 20.5 0 1 1 90.5 82.8 Z"
            fill="#0A0A0A"
            stroke="#FFFFFF"
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          {showLabels && (
            <text
              x={cx}
              y={cy + 0.5}
              fill="#FFFFFF"
              fontSize="11.5"
              fontWeight="800"
              fontFamily="'Times New Roman', Times, 'Noto Serif Khmer', serif"
              textAnchor="middle"
              dominantBaseline="central"
            >
              Spin
            </text>
          )}
        </svg>
      </div>
    );
  }
);
