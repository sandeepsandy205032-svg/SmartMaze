import React from 'react';
import './gameplay.css';

export default function ObjectivePanel({ objective, levelName }) {
  if (!objective) {
    return (
      <div className="smartmaze-premium-panel">
        <div className="smartmaze-premium-header">{levelName}</div>
        <div className="smartmaze-info-body" style={{ fontStyle: 'italic', fontSize: '0.8rem', color: 'var(--color-muted-sage)' }}>
          "Ancient paths. Forgotten truths. A journey begins."
        </div>
      </div>
    );
  }

  return (
    <div className="smartmaze-codex-objective">
      <div className="smartmaze-codex-objective-title">
        ◈ CURRENT OBJECTIVE
      </div>
      <div className="smartmaze-codex-objective-main">
        {objective.mainTitle || levelName}
      </div>
      {objective.mainDescription && (
        <div className="smartmaze-codex-objective-desc">
          {objective.mainDescription}
        </div>
      )}
      
      {objective.steps && objective.steps.filter(s => s.isDiscovered).length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '4px' }}>
          <div style={{ 
            fontSize: '0.65rem', 
            color: 'var(--color-slate-light)', 
            letterSpacing: '2px', 
            fontWeight: '700',
            marginTop: '8px'
          }}>
            DISCOVERED
          </div>
          {objective.steps.filter(s => s.isDiscovered).map((step) => (
            <div key={step.id} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
              <div style={{ 
                color: step.isCompleted ? 'var(--color-sage-light)' : 'var(--color-slate-light)',
                marginTop: '2px'
              }}>
                {step.isCompleted ? '☑' : '•'}
              </div>
              <div style={{ 
                fontSize: '0.85rem', 
                color: step.isCompleted ? 'var(--color-sage-light)' : 'var(--color-warm-sand)',
                textDecoration: step.isCompleted ? 'line-through' : 'none',
                opacity: step.isCompleted ? 0.7 : 1
              }}>
                {step.text}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
