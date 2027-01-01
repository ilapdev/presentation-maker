import Button from '../Button/Button';
import styles from './SyncStatus.module.css';

type ConnectionStatus =
    | 'online'
    | 'connecting'
    | 'offline'
    | 'denied'
    | 'conflict';

type SyncStatusProps = {
    connection: ConnectionStatus;
    onResolveConflict: (keepLocal: boolean) => void;
};

function SyncStatus({ connection, onResolveConflict }: SyncStatusProps) {
    if (connection === 'online') {
        return null;
    }

    return (
        <div className={styles.container} role="status">
            {connection === 'connecting' && (
                <span>
                    Подключение к совместной работе…
                </span>
            )}

            {connection === 'offline' && (
                <span>
                    Соединение потеряно. Переподключаемся.
                    Не закрывайте страницу с несохранёнными изменениями.
                </span>
            )}

            {connection === 'denied' && (
                <span>
                    Доступ к презентации отсутствует.
                </span>
            )}

            {connection === 'conflict' && (
                <>
                    <span>
                        Не удалось объединить изменения.
                        Выберите, какие изменения сохранить.
                    </span>

                    <Button
                        text="Принять серверные"
                        onClick={() => onResolveConflict(false)}
                    />

                    <Button
                        text="Сохранить мои"
                        onClick={() => onResolveConflict(true)}
                    />
                </>
            )}
        </div>
    );
}

export default SyncStatus;