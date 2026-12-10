import type {ReactNode} from 'react';
export function Details({title='了解更多',children}:{title?:string;children:ReactNode}){return <details className="disclosure"><summary>{title}</summary><div className="detail-body">{children}</div></details>}
