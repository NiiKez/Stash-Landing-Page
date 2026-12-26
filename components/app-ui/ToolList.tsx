import { PLATFORMS, STACK, TOOL_COUNT } from '@/content/project';
import { Icon } from '@/components/site/Icon';
import css from './app-ui.module.css';
import { Pill } from './Pill';

export function ToolList() {
  return (
    <div className={`${css.card} ${css.stack}`}>
      <div className={css.head}><Pill>{PLATFORMS.join(', ')}</Pill><span className={css.meta}>{TOOL_COUNT}</span></div>
      <dl>
        {STACK.map(({ category, tools }) => (
          <div key={category}>
            <dt>{category}</dt>
            <dd><ul>{tools.map(tool => <li key={tool.name}><span className={css.mark}><Icon name={tool.mark} /></span>{tool.name}</li>)}</ul></dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
