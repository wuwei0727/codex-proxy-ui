import type Aside from './components/Aside.vue'
import type Footer from './components/Footer.vue'
import type Header from './components/Header.vue'
import type Main from './components/Main.vue'
import type Container from './Container.vue'

export interface ContainerProps { direction?: 'horizontal' | 'vertical' }
export type ContainerInstance = InstanceType<typeof Container>
export type ContainerSlots = ContainerInstance['$slots']
export interface HeaderProps { height?: string | null }
export type HeaderInstance = InstanceType<typeof Header>
export type HeaderSlots = HeaderInstance['$slots']
export interface AsideProps { width?: string | null }
export type AsideInstance = InstanceType<typeof Aside>
export type AsideSlots = AsideInstance['$slots']
export type MainProps = InstanceType<typeof Main>['$props']
export type MainInstance = InstanceType<typeof Main>
export type MainSlots = MainInstance['$slots']
export interface FooterProps { height?: string | null }
export type FooterInstance = InstanceType<typeof Footer>
export type FooterSlots = FooterInstance['$slots']
