import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Link } from '@inertiajs/react';
import CheckAbility from '../../Permissions/CheckAbility';

export default function Action({
    auth,
    show,
    edit,
    destroy,
    duplicate,
    className,
}) {
    return (
        <div className={className || 'flex justify-center gap-2'}>
            {show && (
                <CheckAbility auth={auth} permission={show?.permission}>
                    <Link
                        href={show.href}
                        {...Object.keys(show).reduce(
                            (acc, key) =>
                                key !== 'href' &&
                                key !== 'icon' &&
                                key !== 'auth' &&
                                key !== 'permission'
                                    ? { ...acc, [key]: destroy[key] }
                                    : acc,
                            {},
                        )}
                        title={show?.title}
                    >
                        <FontAwesomeIcon
                            icon={show?.icon || 'far fa-eye'}
                            className={show?.iconClass || 'text-lg text-info'}
                        />
                    </Link>
                </CheckAbility>
            )}

            {edit && (
                <CheckAbility auth={auth} permission={edit?.permission}>
                    <Link
                        href={edit.href}
                        {...Object.keys(edit).reduce(
                            (acc, key) =>
                                key !== 'href' &&
                                key !== 'icon' &&
                                key !== 'auth' &&
                                key !== 'permission'
                                    ? { ...acc, [key]: edit[key] }
                                    : acc,
                            {},
                        )}
                    >
                        <FontAwesomeIcon
                            icon={edit?.icon || 'far fa-pen-to-square'}
                            className={
                                edit?.iconClass || 'text-lg text-success'
                            }
                        />
                    </Link>
                </CheckAbility>
            )}

            {destroy && (
                <CheckAbility auth={auth} permission={destroy?.permission}>
                    <button
                        type="button"
                        {...Object.keys(destroy).reduce(
                            (acc, key) =>
                                key !== 'href' &&
                                key !== 'icon' &&
                                key !== 'auth' &&
                                key !== 'permission'
                                    ? { ...acc, [key]: destroy[key] }
                                    : acc,
                            {},
                        )}
                    >
                        <FontAwesomeIcon
                            icon={destroy?.icon || 'far fa-trash-alt'}
                            className={
                                destroy?.iconClass || 'text-lg text-danger'
                            }
                        />
                    </button>
                </CheckAbility>
            )}

            {duplicate && (
                <CheckAbility auth={auth} permission={duplicate?.permission}>
                    <Link
                        href={duplicate.href}
                        method={duplicate?.method || 'get'}
                        as={duplicate?.method === 'post' ? 'button' : 'a'}
                        {...Object.keys(duplicate).reduce(
                            (acc, key) =>
                                key !== 'href' &&
                                key !== 'icon' &&
                                key !== 'auth' &&
                                key !== 'permission' &&
                                key !== 'method'
                                    ? { ...acc, [key]: duplicate[key] }
                                    : acc,
                            {},
                        )}
                    >
                        <FontAwesomeIcon
                            icon={duplicate?.icon || 'far fa-clone'}
                            className={
                                duplicate?.iconClass || 'text-lg text-primary'
                            }
                        />
                    </Link>
                </CheckAbility>
            )}
        </div>
    );
}
