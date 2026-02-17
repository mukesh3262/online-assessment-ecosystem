import { useCallback, useEffect, useState } from 'react';
import styles from './styles.module.css';

const ImageViewer = ({
    src,
    currentImage,
    backgroundStyle,
    imageStyle,
    disableScroll,
    closeOnClickOutside,
    onClose,
    closeComponent,
    leftArrowComponent,
    rightArrowComponent,
}) => {
    const [images] = useState(src);
    const [currentIndex, setCurrentIndex] = useState(currentImage ?? 0);

    const changeImage = useCallback(
        (delta) => {
            let nextIndex = (currentIndex + delta) % images.length;
            if (nextIndex < 0) nextIndex = images.length - 1;
            setCurrentIndex(nextIndex);
        },
        [currentIndex, images.length],
    );

    const handleClick = useCallback(
        (event) => {
            if (!event.target || !closeOnClickOutside) {
                return;
            }

            const checkId = event.target.id === 'ReactSimpleImageViewer';
            const checkClass = event.target.classList.contains(
                'react-simple-image-viewer__slide',
            );

            if (checkId || checkClass) {
                event.stopPropagation();
                onClose?.();
            }
        },
        [onClose, closeOnClickOutside],
    );

    const handleKeyDown = useCallback(
        (event) => {
            if (event.key === 'Escape') {
                onClose?.();
            }

            if (['ArrowLeft', 'h'].includes(event.key)) {
                changeImage(-1);
            }

            if (['ArrowRight', 'l'].includes(event.key)) {
                changeImage(1);
            }
        },
        [onClose, changeImage],
    );

    const handleWheel = useCallback(
        (event) => {
            if (event.wheelDeltaY > 0) {
                changeImage(-1);
            } else {
                changeImage(1);
            }
        },
        [changeImage],
    );

    useEffect(() => {
        document.addEventListener('keydown', handleKeyDown);

        if (!disableScroll) {
            document.addEventListener('wheel', handleWheel);
        }

        return () => {
            document.removeEventListener('keydown', handleKeyDown);

            if (!disableScroll) {
                document.removeEventListener('wheel', handleWheel);
            }
        };
    }, [handleKeyDown, handleWheel, disableScroll]);

    return (
        <div
            id="ReactSimpleImageViewer"
            className={`${styles.wrapper} react-simple-image-viewer__modal`}
            onKeyDown={handleKeyDown}
            onClick={handleClick}
            style={backgroundStyle}
        >
            <span
                className={`${styles.close} react-simple-image-viewer__close`}
                onClick={() => onClose?.()}
            >
                {closeComponent || '×'}
            </span>

            {images.length > 1 && (
                <span
                    className={`${styles.navigation} ${styles.prev} react-simple-image-viewer__previous`}
                    onClick={() => changeImage(-1)}
                >
                    {leftArrowComponent || '❮'}
                </span>
            )}

            {images.length > 1 && (
                <span
                    className={`${styles.navigation} ${styles.next} react-simple-image-viewer__next`}
                    onClick={() => changeImage(1)}
                >
                    {rightArrowComponent || '❯'}
                </span>
            )}

            <div
                className={`${styles.content} react-simple-image-viewer__modal-content`}
                onClick={handleClick}
            >
                <div
                    className={`${styles.slide} react-simple-image-viewer__slide`}
                >
                    <img
                        className={styles.image}
                        src={images[currentIndex]}
                        alt=""
                        style={imageStyle}
                    />
                </div>
            </div>
        </div>
    );
};

export default ImageViewer;
