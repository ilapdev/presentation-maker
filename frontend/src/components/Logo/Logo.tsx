import logoImage from '../../assets/images/B.svg';
import styles from './Logo.module.css';

type LogoProps = {
    width?: number;
    className?: string;
};

function Logo({
    width = 24,
    className
}: LogoProps) {
    return (
        <img
            src={logoImage}
            alt="Basic"
            width={width}
            className={`${styles.logo} ${className ?? ''}`}
            draggable={false}
        />
    );
}

export default Logo;