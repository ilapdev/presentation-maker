import styles from './TemplatePanel.module.css';
import type { Slide } from '../../types/slide';
import SlidePreview from '../SlidePreview/SlidePreview';
import type { SlideTemplate } from '../../data/slideTemplates';
import Button from '../Button/Button';

type TemplatePanelProps = {
    slideTemplates: SlideTemplate[]
    onSelect: (template: SlideTemplate) => void
    onClose: () => void
}

function TemplatePanel({
    slideTemplates,
    onSelect,
    onClose
}: TemplatePanelProps) {
    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <span>Шаблоны слайдов</span>
                <Button
                    className={styles.closeButton}
                    onClick={onClose}
                />
            </div>

            <div className={styles.templatesList}>
                {slideTemplates.map((template, index) => (
                    <div
                        key={`${template.name}-${index}`}
                        className={styles.templateItem}
                        onClick={() => onSelect(template)}
                    >
                        <div className={styles.preview}>
                            <SlidePreview
                                size="small"
                                slide={template.slide}
                                selectedObjectId={[]}
                            />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default TemplatePanel;