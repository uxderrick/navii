import { Fragment } from 'react';
import { Menu } from '@base-ui/react/menu';

type Props<T extends string> = {
  label: string;
  triggerText?: string;
  container?: HTMLElement;
  groups?: Record<string,string>;
  options: Record<T, string>;
  value: T;
  change: (value: T) => void;
};

export function ChoiceMenu<T extends string>({ label, triggerText, options, value, change, groups, container }: Props<T>) {
  return <Menu.Root>
    <Menu.Trigger aria-label={label + ', ' + options[value]}>{triggerText ?? options[value]}
      <svg aria-hidden="true" viewBox="0 0 18 18" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="m4 7 5 5 5-5"/>
      </svg>
    </Menu.Trigger>
    <Menu.Portal container={container}><Menu.Positioner align={groups ? "end" : "start"} sideOffset={6} style={{zIndex:60}}>
      <Menu.Popup className={groups ? 'app-menu avatar-options' : 'app-menu'}>
        {(Object.keys(options) as T[]).map(key =>
          <Fragment key={key}>
            {groups?.[key] && <div className="menu-label">{groups[key]}</div>}
            <Menu.Item onClick={() => change(key)} aria-current={value === key}>
              {options[key]}{value === key && <span aria-hidden="true">✓</span>}
            </Menu.Item>
          </Fragment>)}
      </Menu.Popup>
    </Menu.Positioner></Menu.Portal>
  </Menu.Root>;
}
